<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['name', 'price', 'quantity', 'category', 'manufacturer', 'barcode', 'weight', 'in_stock', 'availability'])]
class Product extends Model
{
    protected function casts(): array
    {
        return [
            'price'    => 'decimal:2',
            'quantity' => 'integer',
            'in_stock' => 'boolean',
        ];
    }
}
