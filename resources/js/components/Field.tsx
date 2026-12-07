import NumberInput from '@/components/NumberInput';
import PasswordInput from '@/components/PasswordInput';
import PhoneInput from '@/components/PhoneInput';

interface Props extends React.ComponentProps<'input'> {
    name: string;
    label: string;
    error?: string;
    decimals?: number;
    onValueChange?: (value: string) => void;
}

export default function Field({ label, error, type, onValueChange, ...props }: Props) {
    return (
        <label className="flex flex-col gap-1">
            {label}
            {type === 'password' ? (
                <PasswordInput {...props} />
            ) : type === 'number' ? (
                <NumberInput {...props} onValueChange={onValueChange} />
            ) : type === 'tel' ? (
                <PhoneInput {...props} onValueChange={onValueChange} />
            ) : (
                <input {...props} type={type} className="rounded border px-3 py-2" />
            )}
            {error && <span className="text-sm text-red-600">{error}</span>}
        </label>
    );
}
