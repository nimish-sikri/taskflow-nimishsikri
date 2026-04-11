import { useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useProject, useUpdateProject, useDeleteProject } from "@/hooks/useProjects";
import { useTasks, useCreateTask, useUpdateTask, useDeleteTask } from "@/hooks/useTasks";
import { useAuth } from "@/contexts/AuthContext";
import { TaskList } from "@/components/tasks/TaskList";
import { TaskFilters } from "@/components/tasks/TaskFilters";
import { TaskFormModal } from "@/components/tasks/TaskFormModal";
import { ProjectFormModal } from "@/components/projects/ProjectFormModal";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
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
import { Plus, ArrowLeft, Pencil, Trash2, Circle, Clock, CheckCircle2, AlertCircle } from "lucide-react";
import type { Task, TaskStatus } from "@/types";

export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const { data: project, isLoading: projectLoading, error: projectError } = useProject(id!);
  const updateProject = useUpdateProject();
  const deleteProject = useDeleteProject();

  const [statusFilter, setStatusFilter] = useState<TaskStatus | "all">("all");

  const taskFilters = statusFilter === "all" ? {} : { status: statusFilter };
  const { data: taskData, isLoading: tasksLoading } = useTasks(id!, taskFilters);

  const createTask = useCreateTask(id!);
  const updateTask = useUpdateTask(id!);
  const deleteTask = useDeleteTask(id!);

  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [projectModalOpen, setProjectModalOpen] = useState(false);

  const isOwner = project?.owner_id === user?.id;
  const tasks = taskData?.tasks || [];

  // Compute stats from the project's full task list (unfiltered)
  const stats = useMemo(() => {
    const allTasks = project?.tasks || [];
    const todo = allTasks.filter((t) => t.status === "todo").length;
    const inProgress = allTasks.filter((t) => t.status === "in_progress").length;
    const done = allTasks.filter((t) => t.status === "done").length;
    const total = allTasks.length;
    const overdue = allTasks.filter(
      (t) => t.due_date && t.status !== "done" && new Date(t.due_date) < new Date()
    ).length;
    return { todo, inProgress, done, total, overdue };
  }, [project?.tasks]);

  const progress = stats.total > 0 ? Math.round((stats.done / stats.total) * 100) : 0;

  const handleCreateTask = async (data: any) => {
    await createTask.mutateAsync(data);
  };

  const handleUpdateTask = async (data: any) => {
    if (!editingTask) return;
    await updateTask.mutateAsync({ id: editingTask.id, ...data });
  };

  const handleStatusChange = (taskId: string, status: TaskStatus) => {
    updateTask.mutate({ id: taskId, status });
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setTaskModalOpen(true);
  };

  const handleDeleteTask = (taskId: string) => {
    deleteTask.mutate(taskId);
  };

  const handleUpdateProject = async (data: { name: string; description?: string }) => {
    await updateProject.mutateAsync({ id: id!, ...data });
  };

  const handleDeleteProject = () => {
    deleteProject.mutate(id!, { onSuccess: () => navigate("/") });
  };

  const openCreateTaskModal = () => {
    setEditingTask(null);
    setTaskModalOpen(true);
  };

  if (projectError) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="rounded-md bg-destructive/10 p-4 text-destructive">
          Failed to load project. It may not exist or you don't have access.
        </div>
        <Button variant="ghost" className="mt-4" onClick={() => navigate("/")}>
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to projects
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Header */}
      <div className="mb-6">
        <Button variant="ghost" size="sm" onClick={() => navigate("/")} className="mb-4">
          <ArrowLeft className="h-4 w-4 mr-1" /> Projects
        </Button>

        {projectLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-96" />
          </div>
        ) : project ? (
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h1 className="text-2xl font-bold">{project.name}</h1>
              {project.description && (
                <p className="text-muted-foreground mt-1">{project.description}</p>
              )}
            </div>
            {isOwner && (
              <div className="flex gap-1 shrink-0">
                <Button variant="outline" size="icon" onClick={() => setProjectModalOpen(true)}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger
                    render={<Button variant="outline" size="icon" className="text-destructive hover:text-destructive" />}
                  >
                    <Trash2 className="h-4 w-4" />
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
                        onClick={handleDeleteProject}
                      >
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            )}
          </div>
        ) : null}
      </div>

      {/* Stats dashboard */}
      {!projectLoading && stats.total > 0 && (
        <div className="mb-6 space-y-3">
          {/* Progress bar */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-2 rounded-full bg-secondary overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  progress === 100 ? 'bg-green-500' : 'bg-primary'
                }`}
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-sm font-medium w-10 text-right">{progress}%</span>
          </div>

          {/* Stat cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Card>
              <CardContent className="p-3 flex items-center gap-2.5">
                <div className="rounded-md bg-blue-100 dark:bg-blue-900/30 p-1.5">
                  <Circle className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="text-lg font-bold">{stats.todo}</p>
                  <p className="text-[11px] text-muted-foreground">To Do</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-3 flex items-center gap-2.5">
                <div className="rounded-md bg-amber-100 dark:bg-amber-900/30 p-1.5">
                  <Clock className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                </div>
                <div>
                  <p className="text-lg font-bold">{stats.inProgress}</p>
                  <p className="text-[11px] text-muted-foreground">In Progress</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-3 flex items-center gap-2.5">
                <div className="rounded-md bg-green-100 dark:bg-green-900/30 p-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <p className="text-lg font-bold">{stats.done}</p>
                  <p className="text-[11px] text-muted-foreground">Done</p>
                </div>
              </CardContent>
            </Card>
            {stats.overdue > 0 && (
              <Card className="border-destructive/30">
                <CardContent className="p-3 flex items-center gap-2.5">
                  <div className="rounded-md bg-red-100 dark:bg-red-900/30 p-1.5">
                    <AlertCircle className="h-3.5 w-3.5 text-red-600 dark:text-red-400" />
                  </div>
                  <div>
                    <p className="text-lg font-bold text-destructive">{stats.overdue}</p>
                    <p className="text-[11px] text-muted-foreground">Overdue</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}

      {/* Filters + Add button */}
      <div className="flex items-center justify-between gap-4 mb-4 flex-wrap">
        <TaskFilters status={statusFilter} onStatusChange={setStatusFilter} />
        <Button onClick={openCreateTaskModal}>
          <Plus className="h-4 w-4 mr-2" />
          Add Task
        </Button>
      </div>

      {/* Task list */}
      <TaskList
        tasks={tasks}
        isLoading={tasksLoading}
        onStatusChange={handleStatusChange}
        onEdit={handleEditTask}
        onDelete={handleDeleteTask}
      />

      {/* Modals */}
      <TaskFormModal
        open={taskModalOpen}
        onOpenChange={setTaskModalOpen}
        onSubmit={editingTask ? handleUpdateTask : handleCreateTask}
        task={editingTask}
      />

      {project && (
        <ProjectFormModal
          open={projectModalOpen}
          onOpenChange={setProjectModalOpen}
          onSubmit={handleUpdateProject}
          project={project}
        />
      )}
    </div>
  );
}
