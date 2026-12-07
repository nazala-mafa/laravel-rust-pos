import { usePage } from "@inertiajs/react";
import type { ReactNode } from "react";

import PageHeader from "@/components/PageHeader";

import AuthLayout from "../../layouts/AuthLayout";
import { damages } from "./data";
import Form from "./Form";

export default function Edit() {
  const id = Number(new URL(usePage().url, "http://x").searchParams.get("id"));
  const damage = damages.find((d) => d.id === id) ?? damages[0];

  return (
    <div className="p-6">
      <PageHeader
        title={`Ubah ${damage.reference}`}
        description="Perbarui data pencatatan barang rusak ini."
      />
      <Form
        key={damage.id}
        damage={damage}
        success="Barang rusak diperbarui."
        submit="Simpan"
      />
    </div>
  );
}

Edit.layout = (page: ReactNode) => <AuthLayout width="xl">{page}</AuthLayout>;
