import { usePage } from "@inertiajs/react";
import type { ReactNode } from "react";

import PageHeader from "@/components/PageHeader";

import AuthLayout from "../../layouts/AuthLayout";
import { adjustments } from "./data";
import Form from "./Form";

export default function Edit() {
  const id = Number(new URL(usePage().url, "http://x").searchParams.get("id"));
  const adjustment = adjustments.find((a) => a.id === id) ?? adjustments[0];

  return (
    <div className="p-6">
      <PageHeader
        title={`Ubah ${adjustment.reference}`}
        description="Perbarui data penyesuaian stok ini."
      />
      <Form
        key={adjustment.id}
        adjustment={adjustment}
        success="Penyesuaian stok diperbarui."
        submit="Simpan"
      />
    </div>
  );
}

Edit.layout = (page: ReactNode) => <AuthLayout width="xl">{page}</AuthLayout>;
