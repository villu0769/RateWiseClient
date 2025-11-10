import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { parseApiError } from "./errorService";

export interface Organisation {
  id: number;
  name: string;
  bossEmails?: string[];
  placeCount?: number;
}

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const useOrganisations = (
  pageNumber: number,
  pageSize: number,
  searchByName?: string,
  searchByBossEmail?: string
) =>
  useQuery<{ items: Organisation[]; totalCount: number }, Error>({
    queryKey: ["organisations", pageNumber, pageSize, searchByName, searchByBossEmail],
    queryFn: async () => {
      const query = new URLSearchParams({
        pageNumber: pageNumber.toString(),
        pageSize: pageSize.toString(),
      });
      if (searchByName) query.append("searchByName", searchByName);
      if (searchByBossEmail) query.append("searchByBossEmail", searchByBossEmail);

      const res = await fetch(
        `https://localhost:7095/api/Organisation?${query.toString()}`,
        {
          headers: getAuthHeaders(),
        }
      );

      if (!res.ok) throw new Error("Failed to fetch organisations");

      const json = await res.json();

      return {
        items: json.data.items ?? [],
        totalCount: json.data.totalCount ?? 0,
      };
    },
  });

export const useAddOrganisation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (newOrg: { name: string; bossEmails?: string[] }) => {
      const res = await fetch(`https://localhost:7095/api/Organisation`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(newOrg),
      });

      if (!res.ok) {
        const errorMessage = await parseApiError(res);
        throw new Error(errorMessage || "Failed to add organisation");
      }

      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["organisations"] });
    },
  });
};

export const useUpdateOrganisation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (org: { id: number; name: string; bossEmails?: string[] }) => {
      const body: Record<string, any> = { name: org.name };
      if (org.bossEmails && org.bossEmails.length > 0) {
        body.bossEmails = org.bossEmails;
      }

      const res = await fetch(
        `https://localhost:7095/api/Organisation/${org.id}`,
        {
          method: "PUT",
          headers: getAuthHeaders(),
          body: JSON.stringify(body),
        }
      );

      if (!res.ok) {
        const errorMessage = await parseApiError(res);
        throw new Error(errorMessage || "Failed to update organisation");
      }

      return res.json();
    },

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["organisations"] });
    },
  });
};

export const useDeleteOrganisation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (orgId: number | string) => {
      const res = await fetch(
        `https://localhost:7095/api/Organisation/${orgId}`,
        {
          method: "DELETE",
          headers: getAuthHeaders(),
        }
      );
      if (!res.ok) {
        const errorMessage = await parseApiError(res);
        throw new Error(errorMessage || `Failed to delete organisation`);
      }
      return orgId;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["organisations"] });
    },
  });
};

