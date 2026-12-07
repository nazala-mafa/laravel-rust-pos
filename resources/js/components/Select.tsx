export default function Select({ children, className = '', ...props }: React.ComponentProps<'select'>) {
    return (
        <span className="relative inline-flex">
            <select {...props} className={`control appearance-none pr-8 ${className}`}>
                {children}
            </select>
            <svg
                viewBox="0 0 24 24"
                className="pointer-events-none absolute top-1/2 right-2 size-4 -translate-y-1/2"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
            >
                <path d="m6 9 6 6 6-6" />
            </svg>
        </span>
    );
}
