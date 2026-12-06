import { Link, router } from '@inertiajs/react';
import type { ReactNode } from 'react';

import AuthLayout from '../../layouts/AuthLayout';

interface User {
    id: number;
    name: string;
    email: string;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface Props {
    users: { data: User[]; links: PaginationLink[] };
}

export default function Index({ users }: Props) {
    const destroy = (user: User) => {
        if (confirm(`Delete ${user.name}?`)) {
            router.delete(`/users/${user.id}`);
        }
    };

    return (
        <div className="mx-auto max-w-3xl p-6">
            <div className="mb-4 flex items-center justify-between">
                <h1 className="text-2xl font-semibold">Users</h1>
                <Link href="/users/create" className="rounded bg-black px-3 py-2 text-white">
                    New user
                </Link>
            </div>

            <table className="w-full text-left">
                <thead>
                    <tr className="border-b">
                        <th className="py-2">Name</th>
                        <th>Email</th>
                        <th />
                    </tr>
                </thead>
                <tbody>
                    {users.data.map((user) => (
                        <tr key={user.id} className="border-b">
                            <td className="py-2">
                                <Link href={`/users/${user.id}`} className="underline">
                                    {user.name}
                                </Link>
                            </td>
                            <td>{user.email}</td>
                            <td className="flex justify-end gap-3 py-2">
                                <Link href={`/users/${user.id}/edit`}>Edit</Link>
                                <button type="button" onClick={() => destroy(user)} className="text-red-600">
                                    Delete
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <nav className="mt-4 flex gap-2">
                {users.links.map((link, index) =>
                    link.url ? (
                        <Link
                            key={index}
                            href={link.url}
                            className={link.active ? 'font-bold' : ''}
                            dangerouslySetInnerHTML={{ __html: link.label }}
                        />
                    ) : (
                        <span key={index} dangerouslySetInnerHTML={{ __html: link.label }} />
                    ),
                )}
            </nav>
        </div>
    );
}

Index.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;
