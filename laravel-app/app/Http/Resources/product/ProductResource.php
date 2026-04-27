<?php

namespace App\Http\Resources\product;

use App\Http\Resources\BaseResource;

class ProductResource extends BaseResource
{
    /**
     * Transform the resource into an array.
     *
     * @param \Illuminate\Http\Request $request
     * @return array
     */
    public function toArray($request)
    {
        if ($this->resource instanceof \Illuminate\Support\Collection) {
            return [
                'products' => $this->resource->map(fn($p) => [
                    'id'           => $p->id,
                    'name'         => $p->name,
                    'price'        => $p->price,
                    'quantity'     => $p->quantity,
                    'category'     => $p->category,
                    'manufacturer' => $p->manufacturer,
                    'barcode'      => $p->barcode,
                    'weight'       => $p->weight,
                    'in_stock'     => $p->in_stock,
                    'availability' => $p->availability,
                    'created_at'   => $p->created_at,
                ])->values()->all(),
            ];
        }

        return [
            'product' => [
                'id'           => $this->id,
                'name'         => $this->name,
                'price'        => $this->price,
                'quantity'     => $this->quantity,
                'category'     => $this->category,
                'manufacturer' => $this->manufacturer,
                'barcode'      => $this->barcode,
                'weight'       => $this->weight,
                'in_stock'     => $this->in_stock,
                'availability' => $this->availability,
                'created_at'   => $this->created_at,
            ],
        ];
    }
}

