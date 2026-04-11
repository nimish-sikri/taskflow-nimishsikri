import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
import { Pencil, Trash2, FolderOpen, CheckCircle2, Circle, ArrowRight } from "lucide-react";
import type { Project } from "@/types";

interface Props {
  project: Project;
  onEdit: (project: Project) => void;
  onDelete: (id: string) => void;
  isOwner: boolean;
}

export function ProjectCard({ project, onEdit, onDelete, isOwner }: Props) {
  const navigate = useNavigate();
  const total = project.task_count || 0;
  const done = project.done_count || 0;
  const progress = total > 0 ? Math.round((done / total) * 100) : 0;
  const isComplete = total > 0 && done === total;

  return (
    <Card
      className="group cursor-pointer transition-all hover:ring-2 hover:ring-primary/20 hover:shadow-md"
      onClick={() => navigate(`/projects/${project.id}`)}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className={`rounded-lg p-2 ${isComplete ? 'bg-green-100 dark:bg-green-900/30' : 'bg-primary/10'}`}>
              {isComplete
                ? <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
                : <FolderOpen className="h-4 w-4 text-primary" />
              }
            </div>
            <CardTitle className="text-base truncate">{project.name}</CardTitle>
          </div>
          {isOwner && (
            <div className="flex gap-0.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onEdit(project)}>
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
                    <AlertDialogTitle>Delete project?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will permanently delete "{project.name}" and all its tasks.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      onClick={() => onDelete(project.id)}
                    >
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground line-clamp-2 min-h-[2.5rem]">
          {project.description || "No description"}
        </p>

        {/* Progress bar */}
        {total > 0 && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">{done} of {total} tasks done</span>
              <span className={`font-medium ${isComplete ? 'text-green-600 dark:text-green-400' : 'text-muted-foreground'}`}>
                {progress}%
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-secondary">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  isComplete
                    ? 'bg-green-500 dark:bg-green-400'
                    : progress > 50
                    ? 'bg-blue-500 dark:bg-blue-400'
                    : 'bg-primary'
                }`}
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-2">
            {total > 0 ? (
              <Badge variant="secondary" className="text-xs font-normal gap-1">
                <Circle className="h-2.5 w-2.5" />
                {total} {total === 1 ? "task" : "tasks"}
              </Badge>
            ) : (
              <Badge variant="outline" className="text-xs font-normal">No tasks yet</Badge>
            )}
          </div>
          <ArrowRight className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
      </CardContent>
    </Card>
  );
}
