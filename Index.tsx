import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";

interface Task {
  id: string;
  task_name: string;
  created_at: string;
}

const Index = () => {
  const [selectedPerson, setSelectedPerson] = useState<string>("rani");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  const people = [
    { value: "rani", label: "Rani" },
    { value: "karthi", label: "Karthi" },
    { value: "mani", label: "Mani" }
  ];

  useEffect(() => {
    fetchTasks();
  }, [selectedPerson]);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from(selectedPerson as any)
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setTasks((data as unknown as Task[]) || []);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      toast({
        title: "Error",
        description: "Failed to fetch tasks",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const addTask = async () => {
    if (!newTask.trim()) {
      toast({
        title: "Error",
        description: "Please enter a task name",
        variant: "destructive",
      });
      return;
    }

    try {
      const { error } = await supabase
        .from(selectedPerson as any)
        .insert([{ task_name: newTask.trim() }]);

      if (error) throw error;

      setNewTask("");
      fetchTasks();
      toast({
        title: "Success",
        description: "Task added successfully",
      });
    } catch (error) {
      console.error("Error adding task:", error);
      toast({
        title: "Error",
        description: "Failed to add task",
        variant: "destructive",
      });
    }
  };

  const completeTask = async (task: Task) => {
    try {
      // Add to completed table
      const { error: insertError } = await supabase
        .from(`${selectedPerson}_completed` as any)
        .insert([{ 
          task_name: task.task_name,
          created_at: task.created_at 
        }]);

      if (insertError) throw insertError;

      // Remove from ongoing table
      const { error: deleteError } = await supabase
        .from(selectedPerson as any)
        .delete()
        .eq("id", task.id);

      if (deleteError) throw deleteError;

      fetchTasks();
      toast({
        title: "Success",
        description: "Task marked as completed",
      });
    } catch (error) {
      console.error("Error completing task:", error);
      toast({
        title: "Error",
        description: "Failed to complete task",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-foreground mb-2">Task Management</h1>
          <p className="text-muted-foreground">Manage tasks for your team</p>
        </div>

        {/* Person Selection */}
        <Card>
          <CardHeader>
            <CardTitle>Select Person</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <Select value={selectedPerson} onValueChange={setSelectedPerson}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Select a person" />
                </SelectTrigger>
                <SelectContent>
                  {people.map((person) => (
                    <SelectItem key={person.value} value={person.value}>
                      {person.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button 
                onClick={() => navigate(`/completed?person=${selectedPerson}`)}
                variant="outline"
              >
                Completed Tasks
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Add Task Form */}
        <Card>
          <CardHeader>
            <CardTitle>Add New Task</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4">
              <Input
                placeholder="Enter task name"
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && addTask()}
                className="flex-1"
              />
              <Button onClick={addTask}>Add Task</Button>
            </div>
          </CardContent>
        </Card>

        {/* Ongoing Tasks */}
        <Card>
          <CardHeader>
            <CardTitle>Ongoing Tasks for {people.find(p => p.value === selectedPerson)?.label}</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">Loading tasks...</p>
              </div>
            ) : tasks.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No ongoing tasks</p>
              </div>
            ) : (
              <div className="space-y-3">
                {tasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center justify-between p-4 border rounded-lg bg-card"
                  >
                    <div>
                      <h3 className="font-medium text-card-foreground">{task.task_name}</h3>
                      <p className="text-sm text-muted-foreground">
                        Created: {new Date(task.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <Button
                      onClick={() => completeTask(task)}
                      size="sm"
                      variant="outline"
                    >
                      ✔
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Index;