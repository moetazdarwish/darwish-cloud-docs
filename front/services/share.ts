import api from "@/lib/api";

export type ShareUser = {
  id: number;
  name: string;
  email: string;
};

export type SharedDocument = {
  id: number;
  title: string;
  owner_name: string;
  updated_at: string;
};

export async function getUsers(): Promise<ShareUser[]> {
  const { data } = await api.get<ShareUser[]>("/api/users/");
  return data;
}

export async function shareDocument(
  documentId: number,
  userId: number
): Promise<{ message: string }> {
  const { data } = await api.post<{ message: string }>(
    `/api/documents/${documentId}/share/`,
    { user_id: userId }
  );
  return data;
}

export async function getSharedDocuments(): Promise<SharedDocument[]> {
  const { data } = await api.get<SharedDocument[]>("/api/documents/shared/");
  return data;
}
