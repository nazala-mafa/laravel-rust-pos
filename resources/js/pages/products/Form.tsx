import { Form as InertiaForm } from '@inertiajs/react';

import CategoryPicker from '@/components/CategoryPicker';
import Field from '@/components/Field';
import FormActions from '@/components/FormActions';
import FormLayout from '@/components/FormLayout';

interface Category {
    id: number;
    name: string;
}

interface Props {
    action: string;
    method: 'post' | 'put';
    product?: { name: string; description: string; price: string; stock: number; categories?: Category[] };
    categories: Category[];
    submit: string;
}

export default function Form({ action, method, product, categories, submit }: Props) {
    return (
        <InertiaForm action={action} method={method}>
            {({ errors, processing }) => (
                <FormLayout
                    main={
                        <>
                            <Field name="name" label="Nama" defaultValue={product?.name} error={errors.name} />
                            <label className="flex flex-col gap-1">
                                Deskripsi
                                <textarea
                                    name="description"
                                    rows={4}
                                    defaultValue={product?.description}
                                    className="rounded border px-3 py-2"
                                />
                                {errors.description && (
                                    <span className="text-sm text-red-600">{errors.description}</span>
                                )}
                            </label>
                            <Field
                                name="price"
                                label="Harga"
                                type="number"
                                defaultValue={product?.price}
                                error={errors.price}
                            />
                            <Field
                                name="stock"
                                label="Stok"
                                type="number"
                                decimals={0}
                                defaultValue={product?.stock}
                                error={errors.stock}
                            />
                        </>
                    }
                    aside={
                        <>
                            <FormActions submit={submit} processing={processing} cancelHref="/products" />
                            <CategoryPicker
                                categories={categories}
                                selected={product?.categories}
                                error={errors.category_ids}
                            />
                        </>
                    }
                />
            )}
        </InertiaForm>
    );
}
