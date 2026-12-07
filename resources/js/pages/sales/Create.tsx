import type { ReactNode } from 'react';

import AuthLayout from '../../layouts/AuthLayout';
import Form from './Form';

export default function Create() {
    return <Form />;
}

Create.layout = (page: ReactNode) => <AuthLayout width="xl">{page}</AuthLayout>;
