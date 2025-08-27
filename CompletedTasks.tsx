import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

interface CompletedTask {
  id: string;
  task_name: string;
  created_at: string;
  completed_at: string;
}

const CompletedTasks = () => {
  const [searchParams] = useSearchParams();
  const selectedPerson = searchParams.get("person") || "rani";
  const [tasks, setTasks] = useState<CompletedTask[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  const people = [
    { value: "rani", label: "Rani" },
    { value: "karthi", label: "Karthi" },
    { value: "mani", label: "Mani" }
  ];

  useEffect(() => {
    fetchCompletedTasks();
  }, [selectedPerson]);

  const fetchCompletedTasks = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from(`${selectedPerson}_completed` as any)
        .select("*")
        .order("completed_at", { ascending: false });

      if (error) throw error;
      setTasks((data as unknown as CompletedTask[]) || []);
    } catch (error) {
      console.error("Error fetching completed tasks:", error);
      toast({
        title: "Error",
        description: "Failed to fetch completed tasks",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Button
            onClick={() => navigate("/")}
            variant="outline"
            size="sm"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Homepage
          </Button>
          <div>
            <h1 className="text-4xl font-bold text-foreground">Completed Tasks</h1>
            <p className="text-muted-foreground">
              Completed tasks for {selectedPerson.charAt(0).toUpperCase() + selectedPerson.slice(1)}
            </p>
          </div>
        </div>

        {/* Completed Tasks */}
        <Card>
          <CardHeader>
            <CardTitle>
              Completed Tasks for {selectedPerson.charAt(0).toUpperCase() + selectedPerson.slice(1)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">Loading completed tasks...</p>
              </div>
            ) : tasks.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No completed tasks</p>
              </div>
            ) : (
              <div className="space-y-3">
                {tasks.map((task) => (
                  <div
                    key={task.id}
                    className="p-4 border rounded-lg bg-card"
                  >
                    <div>
                      <h3 className="font-medium text-card-foreground">{task.task_name}</h3>
                      <div className="text-sm text-muted-foreground space-y-1">
                        <p>Created: {new Date(task.created_at).toLocaleDateString()}</p>
                        <p>Completed: {new Date(task.completed_at).toLocaleDateString()}</p>
                      </div>
                    </div>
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

export default CompletedTasks;