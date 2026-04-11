import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { TaskStatus } from "@/types";

interface Props {
  status: TaskStatus | "all";
  onStatusChange: (status: TaskStatus | "all") => void;
}

export function TaskFilters({ status, onStatusChange }: Props) {
  return (
    <Tabs value={status} onValueChange={(v) => onStatusChange(v as TaskStatus | "all")}>
      <TabsList>
        <TabsTrigger value="all">All</TabsTrigger>
        <TabsTrigger value="todo">To Do</TabsTrigger>
        <TabsTrigger value="in_progress">In Progress</TabsTrigger>
        <TabsTrigger value="done">Done</TabsTrigger>
      </TabsList>
    </Tabs>
  );
}
