import Form from './Form';

export default function Create() {
    return (
        <div className="mx-auto max-w-xl p-6">
            <h1 className="mb-4 text-2xl font-semibold">New user</h1>
            <Form action="/users" method="post" submit="Create" />
        </div>
    );
}
