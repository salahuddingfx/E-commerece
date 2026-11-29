<?php

declare(strict_types=1);

namespace App;

use Psr\Http\Message\UploadedFileInterface;

class UploadHelper
{
    public static function saveImage(UploadedFileInterface $file, string $uploadDir): ?string
    {
        if ($file->getError() !== UPLOAD_ERR_OK) {
            return null;
        }

        $allowedExtensions = ['jpg', 'jpeg', 'png', 'webp', 'gif'];
        $originalName = $file->getClientFilename() ?? 'image.jpg';
        $ext = strtolower(pathinfo($originalName, PATHINFO_EXTENSION));

        if (!in_array($ext, $allowedExtensions, true)) {
            return null;
        }

        if (!is_dir($uploadDir)) {
            mkdir($uploadDir, 0775, true);
        }

        $filename = sprintf('prod_%s_%s.%s', date('YmdHis'), bin2hex(random_bytes(4)), $ext);
        $targetPath = rtrim($uploadDir, '/') . '/' . $filename;
        $file->moveTo($targetPath);

        return '/uploads/' . $filename;
    }
}
