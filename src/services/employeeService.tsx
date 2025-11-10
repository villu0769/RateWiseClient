import { useQuery, useMutation } from "@tanstack/react-query";
import { parseApiError } from "./errorService";

export interface Employee {
  id: number;
  name: string;
  email: string;
  role: string;
  workplaceName?: string;
  workplaceId?: number;
}

export const useEmployees = (pageNumber: number = 1, pageSize: number = 10) =>
  useQuery<
    {
      data: {
        items: Employee[];
        totalCount: number;
        page: number;
        pageSize: number;
      };
    },
    Error
  >({
    queryKey: ["employee", pageNumber, pageSize],
    queryFn: async () => {
      const token = localStorage.getItem("token");
      const res = await fetch(
        `https://localhost:7095/api/User?pageNumber=${pageNumber}&pageSize=${pageSize}&role=employee`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      if (!res.ok) {
        const errorMessage = await parseApiError(res);
        throw new Error(errorMessage || "Failed to fetch employees");
      }
      return await res.json();
    },
  });

export const useDeleteEmployee = () =>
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
        throw new Error(errorMessage || "Failed to delete employee");
      }
    },
  });
