import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Pencil, Trash2, Calendar, CheckCircle2 } from "lucide-react";
import type { Task, TaskStatus } from "@/types";

interface Props {
  task: Task;
  onStatusChange: (id: string, status: TaskStatus) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}

const priorityConfig: Record<string, { label: string; class: string }> = {
  high: { label: "High", class: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-red-200 dark:border-red-800" },
  medium: { label: "Medium", class: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200 dark:border-amber-800" },
  low: { label: "Low", class: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-green-200 dark:border-green-800" },
};

const statusLabels: Record<TaskStatus, string> = {
  todo: "To Do",
  in_progress: "In Progress",
  done: "Done",
};

export function TaskCard({ task, onStatusChange, onEdit, onDelete }: Props) {
  const isOverdue =
    task.due_date && task.status !== "done" && new Date(task.due_date) < new Date();
  const isDone = task.status === "done";
  const priority = priorityConfig[task.priority] || priorityConfig.medium;

  return (
    <Card className={`group transition-all hover:ring-1 hover:ring-primary/20 ${isDone ? 'opacity-75' : ''}`}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              {isDone && <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0" />}
              <h4 className={`font-medium ${isDone ? 'line-through text-muted-foreground' : ''}`}>
                {task.title}
              </h4>
            </div>
            {task.description && (
              <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                {task.description}
              </p>
            )}
          </div>
          <div className="flex gap-0.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onEdit(task)}>
              <Pencil className="h-3 w-3" />
            </Button>
            <AlertDialog>
              <AlertDialogTrigger
                render={<Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive" />}
              >
                <Trash2 className="h-3 w-3" />
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete task?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will permanently delete "{task.title}".
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    onClick={() => onDelete(task.id)}
                  >
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>

        <div className="flex items-center gap-2 mt-3 flex-wrap">
          <Select
            value={task.status}
            onValueChange={(v) => onStatusChange(task.id, v as TaskStatus)}
          >
            <SelectTrigger className="h-7 w-[130px] text-xs">
              <SelectValue>{statusLabels[task.status]}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todo">To Do</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="done">Done</SelectItem>
            </SelectContent>
          </Select>

          <Badge variant="outline" className={`text-xs ${priority.class}`}>
            {priority.label}
          </Badge>

          {task.due_date && (
            <span
              className={`inline-flex items-center gap-1 text-xs rounded-md px-2 py-0.5 ${
                isOverdue
                  ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 font-medium"
                  : "text-muted-foreground"
              }`}
            >
              <Calendar className="h-3 w-3" />
              {new Date(task.due_date).toLocaleDateString()}
              {isOverdue && " — overdue"}
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
