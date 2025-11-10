import { useQuery, useMutation } from "@tanstack/react-query";
import { parseApiError } from "./errorService"; // adjust path

export interface Boss {
  id: number;
  name: string;
  email: string;
  role: string;
  organisationName?: string;
}

export interface BossInput {
  name: string;
  email: string;
  organisationName?: string;
}

export const useBosses = (pageNumber: number = 1, pageSize: number = 10) =>
  useQuery<
    {
      data: {
        items: Boss[];
        totalCount: number;
        page: number;
        pageSize: number;
      };
    },
    Error
  >({
    queryKey: ["boss", pageNumber, pageSize],
    queryFn: async () => {
      const token = localStorage.getItem("token");
      const res = await fetch(
        `https://localhost:7095/api/User?pageNumber=${pageNumber}&pageSize=${pageSize}&role=boss`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      if (!res.ok) {
        const errorMessage = await parseApiError(res);
        throw new Error(errorMessage || "Failed to fetch bosses");
      }
      return await res.json();
    },
  });

export const useDeleteBoss = () =>
  useMutation<void, Error, number | string>({
    mutationFn: async (id) => {
      const token = localStorage.getItem("token");
      const res = await fetch(`https://localhost:7095/api/User/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) {
        const errorMessage = await parseApiError(res);
        throw new Error(errorMessage || "Failed to delete boss");
      }
    },
  });
