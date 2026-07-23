<?php

declare(strict_types=1);

use Illuminate\Contracts\Http\Kernel;
use Illuminate\Http\Request;

$root = dirname(__DIR__);
$target = $root . DIRECTORY_SEPARATOR . 'static-preview';
$publicAssets = $root . DIRECTORY_SEPARATOR . 'public' . DIRECTORY_SEPARATOR . 'assets';
$publicFavicon = $root . DIRECTORY_SEPARATOR . 'public' . DIRECTORY_SEPARATOR . 'favicon.ico';
$nodeModules = $root . DIRECTORY_SEPARATOR . 'node_modules';

require $root . DIRECTORY_SEPARATOR . 'vendor' . DIRECTORY_SEPARATOR . 'autoload.php';
$app = require $root . DIRECTORY_SEPARATOR . 'bootstrap' . DIRECTORY_SEPARATOR . 'app.php';
$kernel = $app->make(Kernel::class);

function removeTree(string $path, string $allowedParent): void
{
    $realParent = realpath(dirname($path));
    $realAllowed = realpath($allowedParent);
    if ($realParent !== $realAllowed || basename($path) !== 'static-preview') {
        throw new RuntimeException('Refusing to remove an unexpected export directory.');
    }
    if (!is_dir($path)) return;
    $iterator = new RecursiveIteratorIterator(
        new RecursiveDirectoryIterator($path, FilesystemIterator::SKIP_DOTS),
        RecursiveIteratorIterator::CHILD_FIRST,
    );
    foreach ($iterator as $item) {
        $item->isDir() ? rmdir($item->getPathname()) : unlink($item->getPathname());
    }
    rmdir($path);
}

function copyTree(string $source, string $destination): void
{
    if (!is_dir($source)) throw new RuntimeException("Missing asset directory: {$source}");
    if (!is_dir($destination) && !mkdir($destination, 0777, true) && !is_dir($destination)) {
        throw new RuntimeException("Unable to create directory: {$destination}");
    }
    $iterator = new RecursiveIteratorIterator(
        new RecursiveDirectoryIterator($source, FilesystemIterator::SKIP_DOTS),
        RecursiveIteratorIterator::SELF_FIRST,
    );
    foreach ($iterator as $item) {
        $relative = $iterator->getSubPathName();
        $output = $destination . DIRECTORY_SEPARATOR . $relative;
        if ($item->isDir()) {
            if (!is_dir($output)) mkdir($output, 0777, true);
        } else {
            copy($item->getPathname(), $output);
        }
    }
}

function writeFile(string $path, string $content): void
{
    $directory = dirname($path);
    if (!is_dir($directory) && !mkdir($directory, 0777, true) && !is_dir($directory)) {
        throw new RuntimeException("Unable to create directory: {$directory}");
    }
    if (file_put_contents($path, $content) === false) {
        throw new RuntimeException("Unable to write file: {$path}");
    }
}

function staticHtml(string $html): string
{
    $local = implode(PHP_EOL, [
        '    <link rel="stylesheet" href="/assets/vendor/poppins/poppins.css">',
        '    <link rel="stylesheet" href="/assets/vendor/bootstrap/bootstrap.min.css">',
        '    <link rel="stylesheet" href="/assets/vendor/phosphor/regular/style.css">',
        '    <link rel="stylesheet" href="/assets/vendor/phosphor/fill/style.css">',
    ]) . PHP_EOL;
    $html = preg_replace('#https?://localhost(?::\d+)?/#', '/', $html) ?? $html;
    $html = preg_replace('#\s*<link rel="preconnect" href="https://fonts\.googleapis\.com">#', '', $html) ?? $html;
    $html = preg_replace('#\s*<link rel="preconnect" href="https://fonts\.gstatic\.com" crossorigin>#', '', $html) ?? $html;
    $html = preg_replace('#\s*<link href="https://fonts\.googleapis\.com/[^\"]+" rel="stylesheet">#', '', $html) ?? $html;
    $html = preg_replace('#\s*<link href="https://cdn\.jsdelivr\.net/[^\"]+" rel="stylesheet">#', '', $html) ?? $html;
    $html = preg_replace('#\s*<script src="https://unpkg\.com/@phosphor-icons/web"></script>#', '', $html) ?? $html;
    $html = str_replace('    <script src="/assets/js/core/theme-boot.js"></script>', $local . '    <script src="/assets/js/core/theme-boot.js"></script>', $html);
    foreach (['login', 'dashboard', 'profile', 'settings', 'reports'] as $route) {
        $html = str_replace('href="/' . $route . '"', 'href="/' . $route . '/"', $html);
    }
    return $html;
}

removeTree($target, $root);
mkdir($target, 0777, true);
copyTree($publicAssets, $target . DIRECTORY_SEPARATOR . 'assets');
if (!is_file($publicFavicon) || !copy($publicFavicon, $target . DIRECTORY_SEPARATOR . 'favicon.ico')) {
    throw new RuntimeException('Unable to copy the application favicon.');
}

$pages = [
    '/' => 'index.html',
    '/login' => 'login/index.html',
    '/dashboard' => 'dashboard/index.html',
    '/profile' => 'profile/index.html',
    '/settings' => 'settings/index.html',
    '/reports' => 'reports/index.html',
];
foreach ($pages as $uri => $relative) {
    $request = Request::create($uri, 'GET', [], [], [], ['HTTP_HOST' => 'localhost']);
    $response = $kernel->handle($request);
    if ($response->getStatusCode() !== 200) {
        throw new RuntimeException("Could not render {$uri}: HTTP {$response->getStatusCode()}");
    }
    writeFile($target . DIRECTORY_SEPARATOR . str_replace('/', DIRECTORY_SEPARATOR, $relative), staticHtml($response->getContent()));
    $kernel->terminate($request, $response);
}

$vendor = $target . DIRECTORY_SEPARATOR . 'assets' . DIRECTORY_SEPARATOR . 'vendor';
mkdir($vendor . DIRECTORY_SEPARATOR . 'bootstrap', 0777, true);
mkdir($vendor . DIRECTORY_SEPARATOR . 'poppins', 0777, true);
copy(
    $nodeModules . DIRECTORY_SEPARATOR . 'bootstrap' . DIRECTORY_SEPARATOR . 'dist' . DIRECTORY_SEPARATOR . 'css' . DIRECTORY_SEPARATOR . 'bootstrap.min.css',
    $vendor . DIRECTORY_SEPARATOR . 'bootstrap' . DIRECTORY_SEPARATOR . 'bootstrap.min.css',
);
$phosphorSource = $nodeModules . DIRECTORY_SEPARATOR . '@phosphor-icons' . DIRECTORY_SEPARATOR . 'web' . DIRECTORY_SEPARATOR . 'src';
foreach (['regular' => 'Phosphor', 'fill' => 'Phosphor-Fill'] as $variant => $fontName) {
    $variantTarget = $vendor . DIRECTORY_SEPARATOR . 'phosphor' . DIRECTORY_SEPARATOR . $variant;
    mkdir($variantTarget, 0777, true);
    $style = file_get_contents($phosphorSource . DIRECTORY_SEPARATOR . $variant . DIRECTORY_SEPARATOR . 'style.css');
    if ($style === false) throw new RuntimeException("Unable to read Phosphor {$variant} stylesheet.");
    $style = preg_replace(
        '#src:\s*url\("\./' . preg_quote($fontName, '#') . '\.woff2"\).*?;#s',
        'src: url("./' . $fontName . '.woff2") format("woff2");',
        $style,
        1,
    ) ?? $style;
    writeFile($variantTarget . DIRECTORY_SEPARATOR . 'style.css', $style);
    copy(
        $phosphorSource . DIRECTORY_SEPARATOR . $variant . DIRECTORY_SEPARATOR . $fontName . '.woff2',
        $variantTarget . DIRECTORY_SEPARATOR . $fontName . '.woff2',
    );
}

$poppinsSource = $nodeModules . DIRECTORY_SEPARATOR . '@fontsource' . DIRECTORY_SEPARATOR . 'poppins' . DIRECTORY_SEPARATOR . 'files';
$poppinsTarget = $vendor . DIRECTORY_SEPARATOR . 'poppins';
$fontCss = [];
foreach ([400, 500, 600, 700] as $weight) {
    $filename = "poppins-latin-{$weight}-normal.woff2";
    copy($poppinsSource . DIRECTORY_SEPARATOR . $filename, $poppinsTarget . DIRECTORY_SEPARATOR . $filename);
    $fontCss[] = "@font-face {\n  font-family: 'Poppins';\n  font-style: normal;\n  font-display: swap;\n  font-weight: {$weight};\n  src: url('./{$filename}') format('woff2');\n}";
}
writeFile($poppinsTarget . DIRECTORY_SEPARATOR . 'poppins.css', implode("\n\n", $fontCss) . "\n");

$staticReplacements = [
    $target . '/assets/js/auth/guard.js' => ['/login' => '/login/'],
    $target . '/assets/js/auth/guest-guard.js' => ['/dashboard' => '/dashboard/'],
    $target . '/assets/js/auth/login.js' => ['window.location.replace("/dashboard")' => 'window.location.replace("/dashboard/")'],
    $target . '/assets/js/core/app-shell.js' => ['window.location.replace("/login")' => 'window.location.replace("/login/")'],
];
foreach ($staticReplacements as $file => $replacements) {
    $content = file_get_contents($file);
    if ($content === false) throw new RuntimeException("Unable to read {$file}");
    writeFile($file, str_replace(array_keys($replacements), array_values($replacements), $content));
}

echo "Static source exported to static-preview." . PHP_EOL;
