import React, { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Leaf, 
  MessageSquare, 
  BarChart3, 
  Camera,
  Sprout,
  Brain,
  Users,
  TrendingUp,
  MessageCirclePlus,
  TrendingUpIcon
} from 'lucide-react';
import { ImageUpload } from '@/components/ImageUpload';
import { QuerySystem } from '@/components/QuerySystem';
import { AdvisoryDashboard } from '@/components/AdvisoryDashboard';
import { FarmerCommunity } from '@/components/FarmerCommunity';
import { MarketAnalysis } from '@/components/MarketAnalysis';
import { aiService } from '@/services/aiService';
import { toast } from 'sonner';

export default function FarmerApp() {
  const [isAIReady, setIsAIReady] = useState(false);
  const [stats, setStats] = useState({
    queriesProcessed: 0,
    plantsAnalyzed: 0,
    advisoriesGenerated: 0
  });

  useEffect(() => {
    const initializeAI = async () => {
      try {
        await aiService.initialize();
        setIsAIReady(true);
        toast.success('AI system initialized successfully');
      } catch (error) {
        console.error('Failed to initialize AI:', error);
        toast.error('AI initialization failed. Some features may be limited.');
      }
    };

    initializeAI();
  }, []);

  const handleDiagnosisComplete = () => {
    setStats(prev => ({ ...prev, plantsAnalyzed: prev.plantsAnalyzed + 1 }));
  };

  const handleQuerySubmitted = () => {
    setStats(prev => ({ ...prev, queriesProcessed: prev.queriesProcessed + 1 }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-plant-light/5 to-earth-light/5">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-hero text-primary-foreground">
        <div className="absolute inset-0 bg-black/10" />
        <div className="relative container mx-auto px-4 py-12">
          <div className="text-center space-y-4">
            <div className="flex justify-center items-center gap-3 mb-4">
              <div className="p-3 bg-white/20 rounded-full">
                <Sprout className="h-8 w-8" />
              </div>
              <h1 className="text-4xl md:text-5xl font-bold">
                Farmlytics
              </h1>
            </div>
            <p className="text-xl md:text-2xl text-primary-foreground/90 max-w-3xl mx-auto">
              Smart agricultural solutions powered by artificial intelligence
            </p>
            <div className="flex justify-center items-center gap-2 mt-6">
              <Badge variant="secondary" className="bg-white/20 text-primary-foreground border-white/30">
                <Brain className="h-3 w-3 mr-1" />
                AI Powered
              </Badge>
              <Badge 
                variant="secondary" 
                className={`${isAIReady ? 'bg-plant/20 text-primary-foreground border-plant/30' : 'bg-warning/20 text-primary-foreground border-warning/30'}`}
              >
                {isAIReady ? '✓ Ready' : '⏳ Loading'}
              </Badge>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="container mx-auto px-4 -mt-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card className="bg-gradient-plant text-primary-foreground shadow-plant">
            <CardContent className="p-6 text-center">
              <Camera className="h-8 w-8 mx-auto mb-2" />
              <p className="text-2xl font-bold">{stats.plantsAnalyzed}</p>
              <p className="text-sm opacity-90">Plants Analyzed</p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-earth text-primary-foreground shadow-earth">
            <CardContent className="p-6 text-center">
              <MessageSquare className="h-8 w-8 mx-auto mb-2" />
              <p className="text-2xl font-bold">{stats.queriesProcessed}</p>
              <p className="text-sm opacity-90">Queries Answered</p>
            </CardContent>
          </Card>
          <Card className="bg-card border-accent/30 shadow-lg">
            <CardContent className="p-6 text-center">
              <TrendingUp className="h-8 w-8 mx-auto mb-2 text-accent" />
              <p className="text-2xl font-bold text-accent">{stats.advisoriesGenerated}</p>
              <p className="text-sm text-muted-foreground">Smart Advisories</p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 pb-12">
        <Tabs defaultValue="diagnosis" className="w-full">
          <TabsList className="grid w-full grid-cols-5 mb-8 bg-card/50 backdrop-blur-sm">
            <TabsTrigger value="diagnosis" className="flex items-center gap-2">
              <Leaf className="h-4 w-4" />
              Plant Diagnosis
            </TabsTrigger>
            <TabsTrigger value="query" className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              Ask AI Assistant
            </TabsTrigger>
            <TabsTrigger value="advisory" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Farm Advisory
            </TabsTrigger>
            <TabsTrigger value="community" className="flex items-center gap-2">
              <MessageCirclePlus className="h-4 w-4" />
              Community
            </TabsTrigger>
            <TabsTrigger value="market" className="flex items-center gap-2">
              <TrendingUpIcon className="h-4 w-4" />
              Market Analysis
            </TabsTrigger>
          </TabsList>

          <TabsContent value="diagnosis" className="space-y-6">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-semibold text-plant mb-2">
                AI-Powered Plant Disease Detection
              </h2>
              <p className="text-muted-foreground">
                Upload an image of your plant for instant disease diagnosis and treatment recommendations
              </p>
            </div>
            <ImageUpload onDiagnosisComplete={handleDiagnosisComplete} />
          </TabsContent>

          <TabsContent value="query" className="space-y-6">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-semibold text-plant mb-2">
                Smart Farming Assistant
              </h2>
              <p className="text-muted-foreground">
                Get expert advice on farming techniques, crop management, and agricultural best practices
              </p>
            </div>
            <QuerySystem onQuerySubmitted={handleQuerySubmitted} />
          </TabsContent>

          <TabsContent value="advisory" className="space-y-6">
            <AdvisoryDashboard />
          </TabsContent>

          <TabsContent value="community" className="space-y-6">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-semibold text-plant mb-2">
                Farmer Community
              </h2>
              <p className="text-muted-foreground">
                Connect with fellow farmers, share experiences, and learn from each other
              </p>
            </div>
            <FarmerCommunity />
          </TabsContent>

          <TabsContent value="market" className="space-y-6">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-semibold text-plant mb-2">
                Market Price Analysis
              </h2>
              <p className="text-muted-foreground">
                Real-time market prices, trends, and AI-powered predictions for better selling decisions
              </p>
            </div>
            <MarketAnalysis />
          </TabsContent>
        </Tabs>
      </div>

      {/* Footer */}
      <footer className="border-t bg-card/30 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <Sprout className="h-5 w-5 text-plant" />
              <span className="font-semibold text-plant">Farmlytics</span>
            </div>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                 <Users className="h-4 w-4" />
                Empowering farmers worldwide
              </span>
              <span className="flex items-center gap-1">
                <Brain className="h-4 w-4" />
                Powered by AI
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}