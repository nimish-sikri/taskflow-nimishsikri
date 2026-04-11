import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import type { Task, TaskListResponse, TaskStatus, TaskPriority } from "@/types";

interface TaskFilters {
  status?: TaskStatus;
  assignee?: string;
  page?: number;
  limit?: number;
}

export function useTasks(projectId: string, filters: TaskFilters = {}) {
  return useQuery({
    queryKey: ["projects", projectId, "tasks", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters.status) params.set("status", filters.status);
      if (filters.assignee) params.set("assignee", filters.assignee);
      if (filters.page) params.set("page", String(filters.page));
      if (filters.limit) params.set("limit", String(filters.limit));
      const { data } = await api.get<TaskListResponse>(
        `/projects/${projectId}/tasks?${params.toString()}`
      );
      return data;
    },
    enabled: !!projectId,
  });
}

export function useCreateTask(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: {
      title: string;
      description?: string;
      priority?: string;
      assignee_id?: string;
      due_date?: string;
    }) => {
      const { data } = await api.post<Task>(`/projects/${projectId}/tasks`, body);
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["projects", projectId, "tasks"] });
      qc.invalidateQueries({ queryKey: ["projects", projectId] });
    },
  });
}

export function useUpdateTask(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      ...body
    }: {
      id: string;
      title?: string;
      description?: string;
      status?: TaskStatus;
      priority?: TaskPriority;
      assignee_id?: string;
      due_date?: string;
    }) => {
      const { data } = await api.patch<Task>(`/tasks/${id}`, body);
      return data;
    },
    // Optimistic update
    onMutate: async (variables) => {
      await qc.cancelQueries({ queryKey: ["projects", projectId, "tasks"] });

      const previousData = qc.getQueriesData<TaskListResponse>({ queryKey: ["projects", projectId, "tasks"] });

      qc.setQueriesData<TaskListResponse>(
        { queryKey: ["projects", projectId, "tasks"] },
        (old) => {
          if (!old) return old;
          return {
            ...old,
            tasks: old.tasks.map((t): Task =>
              t.id === variables.id ? { ...t, ...variables } as Task : t
            ),
          };
        }
      );

      return { previousData };
    },
    onError: (_err, _vars, context) => {
      if (context?.previousData) {
        for (const [key, data] of context.previousData) {
          qc.setQueryData(key, data);
        }
      }
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: ["projects", projectId, "tasks"] });
      qc.invalidateQueries({ queryKey: ["projects", projectId] });
    },
  });
}

export function useDeleteTask(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/tasks/${id}`);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["projects", projectId, "tasks"] });
      qc.invalidateQueries({ queryKey: ["projects", projectId] });
    },
  });
}
