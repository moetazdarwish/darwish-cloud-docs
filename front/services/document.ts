import api from "@/lib/api";

export type Document = {
  id: number;
  title: string;
  content: string;
  owner: number;
  created_at: string;
  updated_at: string;
};

export type DocumentPayload = {
  title: string;
  content: string;
};

export async function getDocuments(): Promise<Document[]> {
  const { data } = await api.get<Document[]>("/api/documents/");
  return data;
}

export async function getDocument(id: number): Promise<Document> {
  const { data } = await api.get<Document>(`/api/documents/${id}/`);
  return data;
}

export async function createDocument(
  payload: DocumentPayload = { title: "Untitled Document", content: "" }
): Promise<Document> {
  const { data } = await api.post<Document>("/api/documents/", payload);
  return data;
}

export async function updateDocument(
  id: number,
  payload: DocumentPayload
): Promise<Document> {
  const { data } = await api.put<Document>(`/api/documents/${id}/`, payload);
  return data;
}

export async function deleteDocument(id: number): Promise<void> {
  await api.delete(`/api/documents/${id}/`);
}
