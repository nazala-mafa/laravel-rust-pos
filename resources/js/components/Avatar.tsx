interface Props {
    user: { name: string; avatar?: string | null };
    className?: string;
}

export default function Avatar({ user, className = 'size-8 text-sm' }: Props) {
    if (user.avatar) {
        return (
            <img src={`/storage/${user.avatar}`} alt={user.name} className={`rounded-full object-cover ${className}`} />
        );
    }

    return (
        <span
            aria-hidden
            className={`flex items-center justify-center rounded-full bg-teal-700 font-medium text-white ${className}`}
        >
            {user.name.charAt(0).toUpperCase()}
        </span>
    );
}
