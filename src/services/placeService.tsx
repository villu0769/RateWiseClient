import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { parseApiError } from "./errorService";

export interface Place {
  id: number;
  name: string;
  city: string;
  address: string;
  organisationName: string;
}

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const usePlaces = (pageNumber: number, pageSize: number) =>
  useQuery<{ items: Place[]; totalCount: number }, Error>({
    queryKey: ["places", pageNumber, pageSize],
    queryFn: async () => {
      const query = new URLSearchParams({
        pageNumber: pageNumber.toString(),
        pageSize: pageSize.toString(),
      });

      const res = await fetch(
        `https://localhost:7095/api/Place?${query.toString()}`,
        {
          headers: getAuthHeaders(),
        }
      );

      if (!res.ok) throw new Error("Failed to fetch places");

      const json = await res.json();

      return {
        items: json.data.items ?? [],
        totalCount: json.data.totalCount ?? 0,
      };
    },
  });

export const useAddPlace = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (newPlace: { name: string; city: string; address: string }) => {
      const res = await fetch(`https://localhost:7095/api/Place`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(newPlace),
      });

      if (!res.ok) {
        const errorMessage = await parseApiError(res);
        throw new Error(errorMessage || "Failed to add place");
      }

      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["places"] });
    },
  });
};

export const useUpdatePlace = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (updated: { id: number; name: string; city: string; address: string }) => {
      const res = await fetch(
        `https://localhost:7095/api/Place/${updated.id}`,  // <-- FIXED: use path param, not query param
        {
          method: "PUT",
          headers: getAuthHeaders(),
          body: JSON.stringify({
            name: updated.name,
            city: updated.city,
            address: updated.address,
          }),
        }
      );

      if (!res.ok) {
        const errorMessage = await parseApiError(res);
        throw new Error(errorMessage || "Failed to update place");
      }

      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["places"] });
    },
  });
};

export const useDeletePlace = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number | string) => {
      const res = await fetch(
        `https://localhost:7095/api/Place/${id}`,  // <-- FIXED: use path param, not query param
        {
          method: "DELETE",
          headers: getAuthHeaders(),
        }
      );

      if (!res.ok) {
        const errorMessage = await parseApiError(res);
        throw new Error(errorMessage || "Failed to delete place");
      }

      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["places"] });
    },
  });
};
