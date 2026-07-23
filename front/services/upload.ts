import api from "@/lib/api";
import type { Document } from "@/services/document";

export async function importDocument(file: File): Promise<Document> {
  const formData = new FormData();
  formData.append("file", file);

  const { data } = await api.post<Document>("/api/documents/import/", formData);

  return data;
}
