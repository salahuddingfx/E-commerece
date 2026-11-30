<?php

declare(strict_types=1);

namespace App;

class EventBus
{
    private static function stateFile(): string
    {
        $dir = __DIR__ . '/../storage';
        if (!is_dir($dir)) {
            mkdir($dir, 0775, true);
        }
        return $dir . '/events.json';
    }

    public static function read(): array
    {
        $file = self::stateFile();
        if (!is_file($file)) {
            $initial = [
                'products_version' => 1,
                'orders_version' => 1,
                'settings_version' => 1,
                'reviews_version' => 1,
                'last_order' => null,
            ];
            file_put_contents($file, json_encode($initial), LOCK_EX);
            return $initial;
        }
        $raw = file_get_contents($file);
        return json_decode($raw ?: '{}', true) ?: [
            'products_version' => 1,
            'orders_version' => 1,
            'settings_version' => 1,
            'reviews_version' => 1,
            'last_order' => null,
        ];
    }

    public static function bump(string $channel, ?string $meta = null): void
    {
        $state = self::read();
        if ($channel === 'products') {
            $state['products_version'] = (int) ($state['products_version'] ?? 1) + 1;
        } elseif ($channel === 'orders') {
            $state['orders_version'] = (int) ($state['orders_version'] ?? 1) + 1;
            if ($meta !== null) {
                $state['last_order'] = $meta;
            }
        } elseif ($channel === 'settings') {
            $state['settings_version'] = (int) ($state['settings_version'] ?? 1) + 1;
        } elseif ($channel === 'reviews') {
            $state['reviews_version'] = (int) ($state['reviews_version'] ?? 1) + 1;
        }
        file_put_contents(self::stateFile(), json_encode($state), LOCK_EX);
    }
}
