import { Form as InertiaForm } from '@inertiajs/react';

interface Category {
    id: number;
    name: string;
}

interface Props {
    action: string;
    method: 'post' | 'put';
    product?: { name: string; description: string; price: number; stock: number; categories?: Category[] };
    categories: Category[];
    submit: string;
}

export default function Form({ action, method, product, categories, submit }: Props) {
    return (
        <InertiaForm action={action} method={method} className="flex flex-col gap-4">
            {({ errors, processing }) => (
                <>
                    <Field name="name" label="Name" defaultValue={product?.name} error={errors.name} />
                    <label className="flex flex-col gap-1">
                        Description
                        <textarea
                            name="description"
                            rows={4}
                            defaultValue={product?.description}
                            className="rounded border px-3 py-2"
                        />
                        {errors.description && <span className="text-sm text-red-600">{errors.description}</span>}
                    </label>
                    <Field name="price" label="Price" type="number" min={0} defaultValue={product?.price} error={errors.price} />
                    <Field name="stock" label="Stock" type="number" min={0} defaultValue={product?.stock} error={errors.stock} />
                    <fieldset className="flex flex-col gap-1">
                        <legend>Categories</legend>
                        {categories.map((category) => (
                            <label key={category.id} className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    name="category_ids[]"
                                    value={category.id}
                                    defaultChecked={product?.categories?.some((c) => c.id === category.id)}
                                />
                                {category.name}
                            </label>
                        ))}
                        {errors.category_ids && <span className="text-sm text-red-600">{errors.category_ids}</span>}
                    </fieldset>
                    <button type="submit" disabled={processing} className="rounded bg-black px-3 py-2 text-white">
                        {submit}
                    </button>
                </>
            )}
        </InertiaForm>
    );
}

function Field({
    name,
    label,
    error,
    ...props
}: { name: string; label: string; error?: string } & React.ComponentProps<'input'>) {
    return (
        <label className="flex flex-col gap-1">
            {label}
            <input name={name} className="rounded border px-3 py-2" {...props} />
            {error && <span className="text-sm text-red-600">{error}</span>}
        </label>
    );
}
