import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Input } from "./ui/input";
import { Plus, X, Star, ChevronUp, ChevronDown, Edit2, Trash2, SkipForward } from "lucide-react";
import { toast } from "sonner@2.0.3";

interface BusinessModelPageProps {
  onNavigate: (page: string) => void;
}

interface Action {
  text: string;
  effort: number;
}

interface TargetState {
  text: string;
  actions: Action[];
}

interface Ambition {
  text: string;
  targetStates: TargetState[];
}

type Phase = "impact-promise" | "ambitions" | "target-states" | "actions" | "overview";

export function BusinessModelPage({ onNavigate }: BusinessModelPageProps) {
  const [phase, setPhase] = useState<Phase>("impact-promise");
  const [impactPromise, setImpactPromise] = useState("");
  const [ambitions, setAmbitions] = useState<Ambition[]>([]);
  const [currentAmbitionIndex, setCurrentAmbitionIndex] = useState(0);
  const [currentTargetStateIndex, setCurrentTargetStateIndex] = useState(0);

  // Temporary editing states
  const [tempImpactPromise, setTempImpactPromise] = useState("");

  const handleImpactPromiseNext = () => {
    if (tempImpactPromise.trim()) {
      setImpactPromise(tempImpactPromise);
      setPhase("ambitions");
    }
  };

  const addAmbition = () => {
    if (ambitions.length < 3) {
      setAmbitions([...ambitions, { text: "", targetStates: [] }]);
    }
  };

  const removeAmbition = (index: number) => {
    const updated = ambitions.filter((_, i) => i !== index);
    setAmbitions(updated);
    if (currentAmbitionIndex >= updated.length) {
      setCurrentAmbitionIndex(Math.max(0, updated.length - 1));
    }
  };

  const updateAmbition = (index: number, value: string) => {
    const updated = [...ambitions];
    updated[index].text = value;
    setAmbitions(updated);
  };

  const moveAmbition = (index: number, direction: 'up' | 'down') => {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= ambitions.length) return;
    
    const updated = [...ambitions];
    [updated[index], updated[newIndex]] = [updated[newIndex], updated[index]];
    setAmbitions(updated);
    
    if (currentAmbitionIndex === index) {
      setCurrentAmbitionIndex(newIndex);
    } else if (currentAmbitionIndex === newIndex) {
      setCurrentAmbitionIndex(index);
    }
  };

  const handleAmbitionClick = (index: number) => {
    setCurrentAmbitionIndex(index);
    setCurrentTargetStateIndex(0);
    setPhase("target-states");
  };

  const handleAmbitionsNext = () => {
    const filledAmbitions = ambitions.filter(a => a.text.trim() !== "");
    if (filledAmbitions.length === 0) return;
    
    setCurrentAmbitionIndex(0);
    setCurrentTargetStateIndex(0);
    setPhase("target-states");
  };

  const skipAmbitionTargetStates = () => {
    const nextAmbIndex = ambitions.findIndex((amb, idx) => 
      idx > currentAmbitionIndex && amb.text.trim() !== ""
    );
    
    if (nextAmbIndex !== -1) {
      setCurrentAmbitionIndex(nextAmbIndex);
      setCurrentTargetStateIndex(0);
      setPhase("target-states");
    } else {
      setPhase("overview");
    }
  };

  const addTargetState = () => {
    if (ambitions[currentAmbitionIndex].targetStates.length < 3) {
      const updated = [...ambitions];
      updated[currentAmbitionIndex].targetStates.push({ text: "", actions: [] });
      setAmbitions(updated);
    }
  };

  const removeTargetState = (ambIndex: number, tsIndex: number) => {
    const updated = [...ambitions];
    updated[ambIndex].targetStates = updated[ambIndex].targetStates.filter((_, i) => i !== tsIndex);
    setAmbitions(updated);
    
    if (ambIndex === currentAmbitionIndex && currentTargetStateIndex >= updated[ambIndex].targetStates.length) {
      setCurrentTargetStateIndex(Math.max(0, updated[ambIndex].targetStates.length - 1));
    }
  };

  const updateTargetState = (index: number, value: string) => {
    const updated = [...ambitions];
    updated[currentAmbitionIndex].targetStates[index].text = value;
    setAmbitions(updated);
  };

  const moveTargetState = (index: number, direction: 'up' | 'down') => {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    const targetStates = ambitions[currentAmbitionIndex].targetStates;
    if (newIndex < 0 || newIndex >= targetStates.length) return;
    
    const updated = [...ambitions];
    [updated[currentAmbitionIndex].targetStates[index], updated[currentAmbitionIndex].targetStates[newIndex]] = 
    [updated[currentAmbitionIndex].targetStates[newIndex], updated[currentAmbitionIndex].targetStates[index]];
    setAmbitions(updated);
    
    if (currentTargetStateIndex === index) {
      setCurrentTargetStateIndex(newIndex);
    } else if (currentTargetStateIndex === newIndex) {
      setCurrentTargetStateIndex(index);
    }
  };

  const handleTargetStateClick = (ambIndex: number, tsIndex: number) => {
    setCurrentAmbitionIndex(ambIndex);
    setCurrentTargetStateIndex(tsIndex);
    setPhase("actions");
  };

  const handleTargetStatesNext = () => {
    const filledTargetStates = ambitions[currentAmbitionIndex].targetStates.filter(t => t.text.trim() !== "");
    if (filledTargetStates.length === 0) return;
    
    setCurrentTargetStateIndex(0);
    setPhase("actions");
  };

  const skipTargetStateActions = () => {
    const currentAmbition = ambitions[currentAmbitionIndex];
    const nextTsIndex = currentAmbition.targetStates.findIndex((ts, idx) => 
      idx > currentTargetStateIndex && ts.text.trim() !== ""
    );

    if (nextTsIndex !== -1) {
      setCurrentTargetStateIndex(nextTsIndex);
      setPhase("actions");
    } else {
      const nextAmbIndex = ambitions.findIndex((amb, idx) => 
        idx > currentAmbitionIndex && amb.text.trim() !== ""
      );
      
      if (nextAmbIndex !== -1) {
        setCurrentAmbitionIndex(nextAmbIndex);
        setCurrentTargetStateIndex(0);
        setPhase("target-states");
      } else {
        setPhase("overview");
      }
    }
  };

  const addAction = () => {
    if (ambitions[currentAmbitionIndex].targetStates[currentTargetStateIndex].actions.length < 20) {
      const updated = [...ambitions];
      updated[currentAmbitionIndex].targetStates[currentTargetStateIndex].actions.push({ text: "", effort: 3 });
      setAmbitions(updated);
    }
  };

  const removeAction = (ambIndex: number, tsIndex: number, actionIndex: number) => {
    const updated = [...ambitions];
    updated[ambIndex].targetStates[tsIndex].actions = updated[ambIndex].targetStates[tsIndex].actions.filter((_, i) => i !== actionIndex);
    setAmbitions(updated);
  };

  const updateAction = (index: number, field: 'text' | 'effort', value: string | number) => {
    const updated = [...ambitions];
    const action = updated[currentAmbitionIndex].targetStates[currentTargetStateIndex].actions[index];
    if (field === 'text') {
      action.text = value as string;
    } else {
      action.effort = value as number;
    }
    setAmbitions(updated);
  };

  const handleActionsNext = () => {
    const currentAmbition = ambitions[currentAmbitionIndex];
    
    const nextTsIndex = currentAmbition.targetStates.findIndex((ts, idx) => 
      idx > currentTargetStateIndex && ts.text.trim() !== ""
    );

    if (nextTsIndex !== -1) {
      setCurrentTargetStateIndex(nextTsIndex);
      setPhase("actions");
    } else {
      const nextAmbIndex = ambitions.findIndex((amb, idx) => 
        idx > currentAmbitionIndex && amb.text.trim() !== ""
      );
      
      if (nextAmbIndex !== -1) {
        setCurrentAmbitionIndex(nextAmbIndex);
        setCurrentTargetStateIndex(0);
        setPhase("target-states");
      } else {
        setPhase("overview");
      }
    }
  };

  const handleSave = () => {
    toast.success("Strategy saved successfully!");
    console.log("Saving strategy:", { impactPromise, ambitions });
  };

  const handleExport = () => {
    const data = JSON.stringify({ impactPromise, ambitions }, null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "strategy-export.json";
    a.click();
    toast.success("Strategy exported successfully!");
  };

  const editAction = (ambIndex: number, tsIndex: number, actionIndex: number, field: 'text' | 'effort', value: string | number) => {
    const updated = [...ambitions];
    if (field === 'text') {
      updated[ambIndex].targetStates[tsIndex].actions[actionIndex].text = value as string;
    } else {
      updated[ambIndex].targetStates[tsIndex].actions[actionIndex].effort = value as number;
    }
    setAmbitions(updated);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card border-b border-border">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-primary">Strategizer</h1>
          <nav className="flex gap-4">
            <Button variant="ghost" onClick={() => onNavigate('tutorial')}>Tutorial</Button>
            <Button variant="ghost" onClick={() => onNavigate('business-model')}>Business Model</Button>
            {phase !== "overview" && phase !== "impact-promise" && (
              <Button 
                variant="outline" 
                onClick={() => setPhase("overview")}
                className="border-primary/50 text-primary"
              >
                <SkipForward className="h-4 w-4 mr-2" />
                Skip to Overview
              </Button>
            )}
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <AnimatePresence mode="wait">
          {/* IMPACT PROMISE PHASE */}
          {phase === "impact-promise" && (
            <motion.div
              key="impact-promise"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.3 }}
            >
              <div className="mb-6">
                <h2>Step 1: Impact Promise</h2>
                <p className="text-muted-foreground mt-2">
                  The Impact Promise defines the long-term contribution the organization seeks to make. 
                  It anchors ambitions to purpose and ensures strategic choices align with the company's broader mission.
                </p>
              </div>

              <div className="flex justify-end">
                <Card className="w-full max-w-2xl bg-card border-primary/30">
                  <CardHeader>
                    <CardTitle className="text-primary">Impact Promise</CardTitle>
                    <CardDescription>
                      Define your organization's long-term contribution
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <Label htmlFor="impact-promise">Your Impact Promise</Label>
                      <Textarea
                        id="impact-promise"
                        value={tempImpactPromise}
                        onChange={(e) => setTempImpactPromise(e.target.value)}
                        placeholder="Enter your impact promise here..."
                        rows={8}
                        className="resize-none bg-input-background"
                      />
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="mt-8 flex justify-center">
                <Button 
                  onClick={handleImpactPromiseNext}
                  disabled={!tempImpactPromise.trim()}
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  Next
                </Button>
              </div>
            </motion.div>
          )}

          {/* AMBITIONS PHASE */}
          {phase === "ambitions" && (
            <motion.div
              key="ambitions"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.3 }}
            >
              <div className="mb-6">
                <h2>Step 2: Ambitions</h2>
                <p className="text-muted-foreground mt-2">
                  Ambitions establish the specific, measurable goals the organization wants to achieve. 
                  They serve as the anchor for living up to your impact promise.
                </p>
              </div>

              <div className="flex items-center gap-8 justify-end overflow-x-auto pb-4">
                {/* Ambitions */}
                <div className="flex flex-col gap-4 flex-1 max-w-xl">
                  {ambitions.map((ambition, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <Card className="bg-card border-primary/30">
                        <CardHeader className="pb-3">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-sm">Ambition {index + 1}</CardTitle>
                            <div className="flex gap-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => moveAmbition(index, 'up')}
                                disabled={index === 0}
                                className="h-6 w-6 p-0"
                              >
                                <ChevronUp className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => moveAmbition(index, 'down')}
                                disabled={index === ambitions.length - 1}
                                className="h-6 w-6 p-0"
                              >
                                <ChevronDown className="h-4 w-4" />
                              </Button>
                              {ambitions.length > 1 && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => removeAmbition(index)}
                                  className="h-6 w-6 p-0"
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              )}
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <Textarea
                            value={ambition.text}
                            onChange={(e) => updateAmbition(index, e.target.value)}
                            placeholder={`Describe ambition ${index + 1}...`}
                            rows={4}
                            className="resize-none bg-input-background"
                          />
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                  
                  {ambitions.length < 3 && (
                    <Button
                      variant="outline"
                      onClick={addAmbition}
                      className="border-primary/50 text-primary hover:bg-primary/10"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add Ambition
                    </Button>
                  )}
                </div>

                {/* Connecting line to Impact Promise */}
                <svg width="64" height="200" className="flex-shrink-0">
                  {ambitions.map((_, index) => {
                    const y = 80 + index * 160;
                    return (
                      <line
                        key={index}
                        x1="0"
                        y1={y}
                        x2="64"
                        y2="100"
                        stroke="rgba(16, 185, 129, 0.3)"
                        strokeWidth="2"
                      />
                    );
                  })}
                </svg>
                
                <Card className="w-80 bg-card border-primary/30 flex-shrink-0">
                  <CardHeader>
                    <CardTitle className="text-primary">Impact Promise</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">{impactPromise}</p>
                  </CardContent>
                </Card>
              </div>

              <div className="mt-8 flex justify-center gap-4">
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setTempImpactPromise(impactPromise);
                    setPhase("impact-promise");
                  }}
                >
                  Back
                </Button>
                <Button 
                  onClick={handleAmbitionsNext}
                  disabled={ambitions.every(a => !a.text.trim())}
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  Next
                </Button>
              </div>
            </motion.div>
          )}

          {/* TARGET STATES PHASE */}
          {phase === "target-states" && (
            <motion.div
              key="target-states"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.3 }}
            >
              <div className="mb-6">
                <h2>Step 3: Target States for Ambition {currentAmbitionIndex + 1}</h2>
                <p className="text-muted-foreground mt-2">
                  Target states are the conditions necessary to succeed in your ambition.
                </p>
              </div>

              <div className="flex items-start gap-6 justify-end overflow-x-auto pb-4">
                {/* Target States */}
                <div className="flex flex-col gap-4 flex-shrink-0 w-72">
                  {ambitions[currentAmbitionIndex].targetStates.map((targetState, index) => {
                    const isCurrent = index === currentTargetStateIndex;
                    return (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <Card className={`bg-card border-primary/30 ${isCurrent ? 'ring-2 ring-primary/50' : ''}`}>
                          <CardHeader className="pb-3">
                            <div className="flex items-center justify-between">
                              <CardTitle className="text-xs">Target State {index + 1}</CardTitle>
                              <div className="flex gap-1">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => moveTargetState(index, 'up')}
                                  disabled={index === 0}
                                  className="h-6 w-6 p-0"
                                >
                                  <ChevronUp className="h-3 w-3" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => moveTargetState(index, 'down')}
                                  disabled={index === ambitions[currentAmbitionIndex].targetStates.length - 1}
                                  className="h-6 w-6 p-0"
                                >
                                  <ChevronDown className="h-3 w-3" />
                                </Button>
                                {ambitions[currentAmbitionIndex].targetStates.length > 1 && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => removeTargetState(currentAmbitionIndex, index)}
                                    className="h-6 w-6 p-0"
                                  >
                                    <X className="h-3 w-3" />
                                  </Button>
                                )}
                              </div>
                            </div>
                          </CardHeader>
                          <CardContent>
                            <Textarea
                              value={targetState.text}
                              onChange={(e) => updateTargetState(index, e.target.value)}
                              placeholder={`Target state ${index + 1}...`}
                              rows={3}
                              className="resize-none bg-input-background text-sm"
                            />
                          </CardContent>
                        </Card>
                      </motion.div>
                    );
                  })}
                  
                  {ambitions[currentAmbitionIndex].targetStates.length < 3 && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={addTargetState}
                      className="border-primary/50 text-primary hover:bg-primary/10"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add Target State
                    </Button>
                  )}
                </div>

                {/* Connecting lines */}
                <svg width="64" height="300" className="flex-shrink-0">
                  {ambitions[currentAmbitionIndex].targetStates.map((_, index) => {
                    const y = 60 + index * 140;
                    return (
                      <line
                        key={index}
                        x1="0"
                        y1={y}
                        x2="64"
                        y2="100"
                        stroke="rgba(16, 185, 129, 0.3)"
                        strokeWidth="2"
                      />
                    );
                  })}
                </svg>

                {/* All Ambitions */}
                <div className="flex flex-col gap-4 flex-shrink-0 w-64">
                  {ambitions.map((ambition, index) => {
                    const isCurrent = index === currentAmbitionIndex;
                    return (
                      <Card 
                        key={index}
                        className={`cursor-pointer transition-all ${
                          isCurrent 
                            ? 'bg-card border-primary/50 ring-2 ring-primary/50' 
                            : 'bg-card/50 border-primary/20 hover:border-primary/40'
                        }`}
                        onClick={() => !isCurrent && handleAmbitionClick(index)}
                      >
                        <CardHeader className="pb-2">
                          <CardTitle className={`text-sm ${isCurrent ? 'text-primary' : 'text-muted-foreground'}`}>
                            Ambition {index + 1} {isCurrent && '(Editing)'}
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <p className="text-sm text-muted-foreground line-clamp-2">{ambition.text}</p>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>

                {/* Connecting lines to Impact Promise */}
                <svg width="64" height="200" className="flex-shrink-0">
                  {ambitions.map((_, index) => {
                    const y = 48 + index * 100;
                    return (
                      <line
                        key={index}
                        x1="0"
                        y1={y}
                        x2="64"
                        y2="100"
                        stroke="rgba(16, 185, 129, 0.3)"
                        strokeWidth="2"
                      />
                    );
                  })}
                </svg>

                {/* Impact Promise */}
                <Card className="w-64 bg-card border-primary/30 flex-shrink-0 mt-12">
                  <CardHeader>
                    <CardTitle className="text-xs text-primary">Impact Promise</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs text-muted-foreground">{impactPromise}</p>
                  </CardContent>
                </Card>
              </div>

              <div className="mt-8 flex justify-center gap-4">
                <Button 
                  variant="outline" 
                  onClick={() => setPhase("ambitions")}
                >
                  Back
                </Button>
                <Button 
                  variant="outline"
                  onClick={skipAmbitionTargetStates}
                  className="border-primary/30"
                >
                  Skip Target States
                </Button>
                <Button 
                  onClick={handleTargetStatesNext}
                  disabled={ambitions[currentAmbitionIndex].targetStates.every(t => !t.text.trim())}
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  Next
                </Button>
              </div>
            </motion.div>
          )}

          {/* ACTIONS PHASE */}
          {phase === "actions" && (
            <motion.div
              key="actions"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.3 }}
            >
              <div className="mb-6">
                <h2>Step 4: Actions for Target State {currentTargetStateIndex + 1}</h2>
                <p className="text-muted-foreground mt-2">
                  Define specific actions to achieve this target state (up to 20)
                </p>
              </div>

              <div className="flex items-start gap-4 justify-end overflow-x-auto pb-4">
                {/* Actions */}
                <div className="flex flex-col gap-3 flex-shrink-0 w-80">
                  {ambitions[currentAmbitionIndex].targetStates[currentTargetStateIndex].actions.map((action, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Card className="bg-card border-border">
                        <CardContent className="pt-4">
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <Label className="text-xs">Action {index + 1}</Label>
                              {ambitions[currentAmbitionIndex].targetStates[currentTargetStateIndex].actions.length > 1 && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => removeAction(currentAmbitionIndex, currentTargetStateIndex, index)}
                                  className="h-6 w-6 p-0"
                                >
                                  <X className="h-3 w-3" />
                                </Button>
                              )}
                            </div>
                            <Input
                              value={action.text}
                              onChange={(e) => updateAction(index, 'text', e.target.value)}
                              placeholder={`Action ${index + 1}...`}
                              className="bg-input-background text-sm"
                            />
                            <div className="space-y-1">
                              <Label className="text-xs">Effort Score</Label>
                              <div className="flex items-center gap-2">
                                {[1, 2, 3, 4, 5].map((score) => (
                                  <button
                                    key={score}
                                    onClick={() => updateAction(index, 'effort', score)}
                                    className="focus:outline-none"
                                  >
                                    <Star
                                      className={`h-4 w-4 ${
                                        score <= action.effort
                                          ? 'fill-primary text-primary'
                                          : 'text-muted-foreground'
                                      }`}
                                    />
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                  
                  {ambitions[currentAmbitionIndex].targetStates[currentTargetStateIndex].actions.length < 20 && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={addAction}
                      className="border-primary/50 text-primary hover:bg-primary/10"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add Action
                    </Button>
                  )}
                </div>

                {/* Connecting line */}
                <div className="w-8 h-0.5 bg-primary/30 flex-shrink-0 mt-16"></div>

                {/* All Target States */}
                <div className="flex flex-col gap-3 flex-shrink-0 w-56">
                  {ambitions[currentAmbitionIndex].targetStates.map((targetState, index) => {
                    const isCurrent = index === currentTargetStateIndex;
                    return (
                      <Card 
                        key={index}
                        className={`cursor-pointer transition-all ${
                          isCurrent 
                            ? 'bg-card border-primary/50 ring-2 ring-primary/50' 
                            : 'bg-card/50 border-primary/30 hover:border-primary/40'
                        }`}
                        onClick={() => !isCurrent && handleTargetStateClick(currentAmbitionIndex, index)}
                      >
                        <CardHeader className="pb-2">
                          <CardTitle className={`text-xs ${isCurrent ? 'text-primary' : 'text-muted-foreground'}`}>
                            Target State {index + 1} {isCurrent && '(Editing)'}
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <p className="text-xs text-muted-foreground line-clamp-2">{targetState.text}</p>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>

                {/* Line */}
                <div className="w-8 h-0.5 bg-primary/30 flex-shrink-0 mt-16"></div>

                {/* All Ambitions */}
                <div className="flex flex-col gap-3 flex-shrink-0 w-52">
                  {ambitions.map((ambition, index) => {
                    const isCurrent = index === currentAmbitionIndex;
                    return (
                      <Card 
                        key={index}
                        className={`cursor-pointer transition-all ${
                          isCurrent 
                            ? 'bg-card border-primary/50 ring-2 ring-primary/50' 
                            : 'bg-card/50 border-primary/20 hover:border-primary/40'
                        }`}
                        onClick={() => !isCurrent && handleAmbitionClick(index)}
                      >
                        <CardHeader className="pb-2">
                          <CardTitle className={`text-xs ${isCurrent ? 'text-primary' : 'text-muted-foreground'}`}>
                            Ambition {index + 1}
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <p className="text-xs text-muted-foreground line-clamp-2">{ambition.text}</p>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>

                {/* Line */}
                <div className="w-8 h-0.5 bg-primary/30 flex-shrink-0 mt-16"></div>

                {/* Impact Promise */}
                <Card className="w-48 bg-card border-primary/30 flex-shrink-0 mt-12">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs text-primary">Impact Promise</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs text-muted-foreground line-clamp-3">{impactPromise}</p>
                  </CardContent>
                </Card>
              </div>

              <div className="mt-8 flex justify-center gap-4">
                <Button 
                  variant="outline" 
                  onClick={() => setPhase("target-states")}
                >
                  Back
                </Button>
                <Button 
                  variant="outline"
                  onClick={skipTargetStateActions}
                  className="border-primary/30"
                >
                  Skip Actions
                </Button>
                <Button 
                  onClick={handleActionsNext}
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  Continue
                </Button>
              </div>
            </motion.div>
          )}

          {/* OVERVIEW PHASE */}
          {phase === "overview" && (
            <motion.div
              key="overview"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
            >
              <div className="mb-6">
                <h2>Strategy Overview</h2>
                <p className="text-muted-foreground mt-2">
                  Your complete strategy tree - hover over elements to edit or remove
                </p>
              </div>

              <div className="overflow-x-auto pb-8">
                <div className="flex gap-6 justify-end min-w-max">
                  {/* Actions Column */}
                  <div className="flex flex-col gap-0 flex-shrink-0">
                    {ambitions.map((ambition, ambIdx) =>
                      ambition.targetStates.map((targetState, tsIdx) => (
                        <div key={`${ambIdx}-${tsIdx}`} className="flex flex-col gap-2 mb-8">
                          {targetState.actions.map((action, actIdx) => (
                            <Card key={actIdx} className="w-64 bg-card border-border group relative">
                              <CardContent className="pt-4 pb-3">
                                <div className="flex items-start justify-between gap-2">
                                  <div className="flex-1 min-w-0">
                                    <Input
                                      value={action.text}
                                      onChange={(e) => editAction(ambIdx, tsIdx, actIdx, 'text', e.target.value)}
                                      className="text-xs mb-2 h-7 bg-input-background"
                                    />
                                    <div className="flex items-center gap-1">
                                      <span className="text-xs text-muted-foreground mr-1">Effort:</span>
                                      {[1, 2, 3, 4, 5].map((score) => (
                                        <button
                                          key={score}
                                          onClick={() => editAction(ambIdx, tsIdx, actIdx, 'effort', score)}
                                          className="focus:outline-none"
                                        >
                                          <Star
                                            className={`h-3 w-3 ${
                                              score <= action.effort
                                                ? 'fill-primary text-primary'
                                                : 'text-muted-foreground'
                                            }`}
                                          />
                                        </button>
                                      ))}
                                    </div>
                                  </div>
                                  <div className="flex flex-col gap-1 flex-shrink-0">
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => {
                                        setCurrentAmbitionIndex(ambIdx);
                                        setCurrentTargetStateIndex(tsIdx);
                                        setPhase("actions");
                                      }}
                                      className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100"
                                    >
                                      <Edit2 className="h-3 w-3" />
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => removeAction(ambIdx, tsIdx, actIdx)}
                                      className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100"
                                    >
                                      <Trash2 className="h-3 w-3 text-destructive" />
                                    </Button>
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      ))
                    )}
                  </div>

                  {/* Lines from Actions to Target States */}
                  <svg width="64" height="1000" className="flex-shrink-0">
                    {ambitions.map((ambition, ambIdx) => {
                      let actionY = 0;
                      return ambition.targetStates.map((targetState, tsIdx) => {
                        const tsY = ambitions.slice(0, ambIdx).reduce((sum, amb) => {
                          return sum + amb.targetStates.reduce((tsSum, ts) => {
                            return tsSum + (ts.actions.length * 64 + (ts.actions.length - 1) * 8) + 32;
                          }, 0);
                        }, 0) + ambition.targetStates.slice(0, tsIdx).reduce((tsSum, ts) => {
                          return tsSum + (ts.actions.length * 64 + (ts.actions.length - 1) * 8) + 32;
                        }, 0) + (targetState.actions.length * 64 + (targetState.actions.length - 1) * 8) / 2 + 32;

                        return targetState.actions.map((_, actIdx) => {
                          const y1 = actionY + 32;
                          actionY += 72;
                          return (
                            <line
                              key={`${ambIdx}-${tsIdx}-${actIdx}`}
                              x1="0"
                              y1={y1}
                              x2="64"
                              y2={tsY}
                              stroke="rgba(16, 185, 129, 0.3)"
                              strokeWidth="2"
                            />
                          );
                        });
                      });
                    })}
                  </svg>

                  {/* Target States Column */}
                  <div className="flex flex-col gap-0 flex-shrink-0">
                    {ambitions.map((ambition, ambIdx) =>
                      ambition.targetStates.map((targetState, tsIdx) => {
                        const actionCount = targetState.actions.length;
                        const height = actionCount > 0 ? actionCount * 64 + (actionCount - 1) * 8 : 80;
                        return (
                          <Card key={`${ambIdx}-${tsIdx}`} className="w-56 bg-card border-primary/30 mb-8 group relative" style={{ height: `${height}px` }}>
                            <CardHeader className="pb-2">
                              <div className="flex items-start justify-between">
                                <CardTitle className="text-xs flex-1">Target State {tsIdx + 1}</CardTitle>
                                <div className="flex gap-1 flex-shrink-0">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => {
                                      setCurrentAmbitionIndex(ambIdx);
                                      setCurrentTargetStateIndex(tsIdx);
                                      setPhase("target-states");
                                    }}
                                    className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100"
                                  >
                                    <Edit2 className="h-3 w-3" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => removeTargetState(ambIdx, tsIdx)}
                                    className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100"
                                  >
                                    <Trash2 className="h-3 w-3 text-destructive" />
                                  </Button>
                                </div>
                              </div>
                            </CardHeader>
                            <CardContent className="h-full overflow-hidden">
                              <Textarea
                                value={targetState.text}
                                onChange={(e) => {
                                  const updated = [...ambitions];
                                  updated[ambIdx].targetStates[tsIdx].text = e.target.value;
                                  setAmbitions(updated);
                                }}
                                className="text-xs bg-input-background resize-none w-full h-16"
                              />
                            </CardContent>
                          </Card>
                        );
                      })
                    )}
                  </div>

                  {/* Lines from Target States to Ambitions */}
                  <svg width="64" height="1000" className="flex-shrink-0">
                    {ambitions.map((ambition, ambIdx) => {
                      const ambY = ambitions.slice(0, ambIdx).reduce((sum, amb) => {
                        return sum + amb.targetStates.reduce((tsSum, ts) => {
                          const actionCount = ts.actions.length;
                          return tsSum + (actionCount > 0 ? actionCount * 64 + (actionCount - 1) * 8 : 80) + 32;
                        }, 0);
                      }, 0) + ambition.targetStates.reduce((tsSum, ts) => {
                        const actionCount = ts.actions.length;
                        return tsSum + (actionCount > 0 ? actionCount * 64 + (actionCount - 1) * 8 : 80) + 32;
                      }, -32) / 2 + 32;

                      return ambition.targetStates.map((targetState, tsIdx) => {
                        const tsY = ambitions.slice(0, ambIdx).reduce((sum, amb) => {
                          return sum + amb.targetStates.reduce((tsSum, ts) => {
                            const actionCount = ts.actions.length;
                            return tsSum + (actionCount > 0 ? actionCount * 64 + (actionCount - 1) * 8 : 80) + 32;
                          }, 0);
                        }, 0) + ambition.targetStates.slice(0, tsIdx).reduce((tsSum, ts) => {
                          const actionCount = ts.actions.length;
                          return tsSum + (actionCount > 0 ? actionCount * 64 + (actionCount - 1) * 8 : 80) + 32;
                        }, 0) + (targetState.actions.length > 0 ? targetState.actions.length * 64 + (targetState.actions.length - 1) * 8 : 80) / 2 + 32;

                        return (
                          <line
                            key={`${ambIdx}-${tsIdx}`}
                            x1="0"
                            y1={tsY}
                            x2="64"
                            y2={ambY}
                            stroke="rgba(16, 185, 129, 0.3)"
                            strokeWidth="2"
                          />
                        );
                      });
                    })}
                  </svg>

                  {/* Ambitions Column */}
                  <div className="flex flex-col gap-0 flex-shrink-0">
                    {ambitions.map((ambition, ambIdx) => {
                      const totalHeight = ambition.targetStates.reduce((sum, ts) => {
                        const actionCount = ts.actions.length;
                        return sum + (actionCount > 0 ? actionCount * 64 + (actionCount - 1) * 8 : 80) + 32;
                      }, -32);
                      
                      return (
                        <Card key={ambIdx} className="w-64 bg-card border-primary/20 mb-8 group relative" style={{ height: `${totalHeight}px` }}>
                          <CardHeader className="pb-2">
                            <div className="flex items-start justify-between">
                              <CardTitle className="text-sm text-primary flex-1">Ambition {ambIdx + 1}</CardTitle>
                              <div className="flex gap-1 flex-shrink-0">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => {
                                    setCurrentAmbitionIndex(ambIdx);
                                    setPhase("ambitions");
                                  }}
                                  className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100"
                                >
                                  <Edit2 className="h-3 w-3" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => removeAmbition(ambIdx)}
                                  className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100"
                                >
                                  <Trash2 className="h-3 w-3 text-destructive" />
                                </Button>
                              </div>
                            </div>
                          </CardHeader>
                          <CardContent className="h-full overflow-hidden">
                            <Textarea
                              value={ambition.text}
                              onChange={(e) => updateAmbition(ambIdx, e.target.value)}
                              className="text-sm bg-input-background resize-none w-full h-20"
                            />
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>

                  {/* Lines from Ambitions to Impact Promise */}
                  <svg width="64" height="1000" className="flex-shrink-0">
                    {ambitions.map((ambition, ambIdx) => {
                      const ambY = ambitions.slice(0, ambIdx).reduce((sum, amb) => {
                        return sum + amb.targetStates.reduce((tsSum, ts) => {
                          const actionCount = ts.actions.length;
                          return tsSum + (actionCount > 0 ? actionCount * 64 + (actionCount - 1) * 8 : 80) + 32;
                        }, 0);
                      }, 0) + ambition.targetStates.reduce((tsSum, ts) => {
                        const actionCount = ts.actions.length;
                        return tsSum + (actionCount > 0 ? actionCount * 64 + (actionCount - 1) * 8 : 80) + 32;
                      }, -32) / 2 + 32;

                      const totalTreeHeight = ambitions.reduce((sum, amb) => {
                        return sum + amb.targetStates.reduce((tsSum, ts) => {
                          const actionCount = ts.actions.length;
                          return tsSum + (actionCount > 0 ? actionCount * 64 + (actionCount - 1) * 8 : 80) + 32;
                        }, 0);
                      }, -32);

                      return (
                        <line
                          key={ambIdx}
                          x1="0"
                          y1={ambY}
                          x2="64"
                          y2={totalTreeHeight / 2 + 32}
                          stroke="rgba(16, 185, 129, 0.3)"
                          strokeWidth="2"
                        />
                      );
                    })}
                  </svg>

                  {/* Impact Promise */}
                  <div className="flex items-center flex-shrink-0" style={{ 
                    height: `${ambitions.reduce((sum, ambition) => {
                      return sum + ambition.targetStates.reduce((tsSum, ts) => {
                        const actionCount = ts.actions.length;
                        return tsSum + (actionCount > 0 ? actionCount * 64 + (actionCount - 1) * 8 : 80) + 32;
                      }, 0);
                    }, -32)}px`
                  }}>
                    <Card className="w-72 bg-card border-primary/30 group relative">
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <CardTitle className="text-primary flex-1">Impact Promise</CardTitle>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setTempImpactPromise(impactPromise);
                              setPhase("impact-promise");
                            }}
                            className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100"
                          >
                            <Edit2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <Textarea
                          value={impactPromise}
                          onChange={(e) => setImpactPromise(e.target.value)}
                          className="text-sm bg-input-background resize-none h-28"
                        />
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex justify-center gap-4">
                <Button 
                  variant="outline"
                  onClick={handleSave}
                >
                  Save Strategy
                </Button>
                <Button 
                  onClick={handleExport}
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  Export Strategy
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
