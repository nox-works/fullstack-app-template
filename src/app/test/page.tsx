"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Toast, ToastAction, ToastClose, ToastDescription, ToastProvider, ToastTitle } from "@/components/ui/toast";
import { useToast } from "@/components/ui/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Check, Settings, LogOut, LayoutDashboard } from "lucide-react";
import { UpgradeModal } from "@/components/upgrade-modal";

export default function TestPage() {
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");

  return (
    <ToastProvider>
      <div className="min-h-screen p-8 bg-muted/50">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-4xl font-bold mb-8">Component Test Page</h1>

          {/* Buttons */}
          <section className="mb-12">
            <h2 className="text-2xl font-semibold mb-4">Buttons</h2>
            <div className="flex flex-wrap gap-4">
              <Button variant="default">Default</Button>
              <Button variant="destructive">Destructive</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="link">Link</Button>
              <Button size="sm">Small</Button>
              <Button size="lg">Large</Button>
              <Button size="icon"><Settings className="h-4 w-4" /></Button>
            </div>
          </section>

          {/* Cards */}
          <section className="mb-12">
            <h2 className="text-2xl font-semibold mb-4">Cards</h2>
            <div className="grid md:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Card Title</CardTitle>
                  <CardDescription>Card description here</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    This is the card content area.
                  </p>
                </CardContent>
                <CardFooter>
                  <Button>Action</Button>
                </CardFooter>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Another Card</CardTitle>
                  <CardDescription>With different content</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    More content here.
                  </p>
                </CardContent>
              </Card>
            </div>
          </section>

          {/* Inputs */}
          <section className="mb-12">
            <h2 className="text-2xl font-semibold mb-4">Inputs & Labels</h2>
            <div className="max-w-md space-y-4">
              <div className="space-y-2">
                <Label htmlFor="test-input">Test Input</Label>
                <Input
                  id="test-input"
                  placeholder="Type something..."
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="disabled-input">Disabled Input</Label>
                <Input id="disabled-input" disabled placeholder="Disabled..." />
              </div>
            </div>
          </section>

          {/* Toasts */}
          <section className="mb-12">
            <h2 className="text-2xl font-semibold mb-4">Toasts</h2>
            <div className="flex flex-wrap gap-4">
              <Button
                onClick={() =>
                  toast({
                    title: "Success!",
                    description: "This is a success toast",
                  })
                }
              >
                Show Success Toast
              </Button>
              <Button
                variant="destructive"
                onClick={() =>
                  toast({
                    title: "Error!",
                    description: "This is an error toast",
                    variant: "destructive",
                  })
                }
              >
                Show Error Toast
              </Button>
              <Button
                variant="outline"
                onClick={() =>
                  toast({
                    title: "With Action",
                    description: "This toast has an action",
                    action: <ToastAction altText="Try again">Try again</ToastAction>,
                  })
                }
              >
                Show Toast with Action
              </Button>
            </div>
          </section>

          {/* Dialogs */}
          <section className="mb-12">
            <h2 className="text-2xl font-semibold mb-4">Dialogs</h2>
            <div className="flex flex-wrap gap-4">
              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                  <Button>Open Dialog</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Dialog Title</DialogTitle>
                    <DialogDescription>
                      This is a dialog description. You can put any content here.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="py-4">
                    <p>Dialog content goes here.</p>
                  </div>
                  <DialogFooter>
                    <Button onClick={() => setDialogOpen(false)}>Close</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              <UpgradeModal
                trigger={<Button variant="outline">Upgrade Modal (Pro)</Button>}
                featureName="Advanced Analytics"
                requiredPlan="pro"
              />
            </div>
          </section>

          {/* Icons */}
          <section className="mb-12">
            <h2 className="text-2xl font-semibold mb-4">Icons (Lucide)</h2>
            <div className="flex gap-4">
              <Check className="h-6 w-6 text-green-500" />
              <Settings className="h-6 w-6" />
              <LogOut className="h-6 w-6" />
              <LayoutDashboard className="h-6 w-6" />
            </div>
          </section>

          {/* Typography */}
          <section className="mb-12">
            <h2 className="text-2xl font-semibold mb-4">Typography</h2>
            <div className="space-y-2">
              <h1 className="text-4xl font-bold">Heading 1</h1>
              <h2 className="text-3xl font-semibold">Heading 2</h2>
              <h3 className="text-2xl font-semibold">Heading 3</h3>
              <p className="text-base">Body text - regular paragraph</p>
              <p className="text-sm text-muted-foreground">
                Small text with muted foreground
              </p>
            </div>
          </section>
        </div>
      </div>
      <Toast />
    </ToastProvider>
  );
}