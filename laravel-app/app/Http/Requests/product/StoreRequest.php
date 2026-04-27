<?php

namespace App\Http\Requests\product;

use Illuminate\Foundation\Http\FormRequest;

class StoreRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name'         => ['required', 'unique:products,name', 'string', 'max:255'],
            'price'        => ['nullable', 'numeric', 'min:0'],
            'quantity'     => ['nullable', 'integer', 'min:0'],
            'category'     => ['nullable', 'string', 'max:255'],
            'manufacturer' => ['nullable', 'string', 'max:255'],
            'barcode'      => ['nullable', 'string', 'max:100'],
            'weight'       => ['nullable', 'string', 'max:50'],
            'in_stock'     => ['nullable', 'boolean'],
            'availability' => ['nullable', 'string', 'max:255'],
        ];
    }
}
