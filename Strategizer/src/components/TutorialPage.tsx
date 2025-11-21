import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";

interface TutorialPageProps {
  onNavigate: (page: string) => void;
}

export function TutorialPage({ onNavigate }: TutorialPageProps) {
  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card border-b border-border">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-primary">Strategizer</h1>
          <nav className="flex gap-4">
            <Button variant="ghost" onClick={() => onNavigate('tutorial')}>Tutorial</Button>
            <Button variant="ghost" onClick={() => onNavigate('business-model')}>Business Model</Button>
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h2>Getting Started</h2>
          <p className="text-muted-foreground mt-2">
            Learn how to use Strategizer to build and analyze your business model
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Step 1: Tutorial Title</CardTitle>
              <CardDescription>Brief description of this step</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Add your tutorial content here. Explain the first key concept or step.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Step 2: Tutorial Title</CardTitle>
              <CardDescription>Brief description of this step</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Add your tutorial content here. Explain the second key concept or step.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Step 3: Tutorial Title</CardTitle>
              <CardDescription>Brief description of this step</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Add your tutorial content here. Explain the third key concept or step.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Step 4: Tutorial Title</CardTitle>
              <CardDescription>Brief description of this step</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Add your tutorial content here. Explain the fourth key concept or step.
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="mt-8 flex justify-center">
          <Button onClick={() => onNavigate('business-model')}>
            Start Building Your Model
          </Button>
        </div>
      </main>
    </div>
  );
}