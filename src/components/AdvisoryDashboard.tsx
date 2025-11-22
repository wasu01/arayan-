import React, { useState, useEffect } from 'react';
import { 
  Sprout, 
  Cloud, 
  Calendar, 
  TrendingUp, 
  Thermometer, 
  Droplets,
  Sun,
  AlertCircle
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/enhanced-button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { aiService, type CropAdvisory } from '@/services/aiService';

interface WeatherData {
  temperature: number;
  humidity: number;
  condition: string;
  recommendation: string;
}

interface SeasonalTip {
  season: string;
  tips: string[];
  icon: React.ReactNode;
}

export const AdvisoryDashboard: React.FC = () => {
  const [selectedCrop, setSelectedCrop] = useState('tomato');
  const [cropAdvisory, setCropAdvisory] = useState<CropAdvisory | null>(null);
  const [weather, setWeather] = useState<WeatherData>({
    temperature: 24,
    humidity: 65,
    condition: 'Partly Cloudy',
    recommendation: 'Good conditions for most crops'
  });

  const crops = [
    { id: 'tomato', name: 'Tomato', icon: '🍅' },
    { id: 'corn', name: 'Corn', icon: '🌽' },
    { id: 'wheat', name: 'Wheat', icon: '🌾' },
    { id: 'potato', name: 'Potato', icon: '🥔' }
  ];

  const seasonalTips: SeasonalTip[] = [
    {
      season: 'Spring',
      icon: <Sprout className="h-5 w-5" />,
      tips: [
        'Prepare soil by adding compost',
        'Start seeds indoors for warm-season crops',
        'Plan crop rotation schedule',
        'Check and repair irrigation systems'
      ]
    },
    {
      season: 'Summer',
      icon: <Sun className="h-5 w-5" />,
      tips: [
        'Monitor water needs closely',
        'Harvest early morning for best quality',
        'Watch for heat stress in plants',
        'Implement pest management strategies'
      ]
    },
    {
      season: 'Fall',
      icon: <Calendar className="h-5 w-5" />,
      tips: [
        'Plant cover crops',
        'Harvest and preserve crops',
        'Prepare for winter storage',
        'Plan next year\'s garden'
      ]
    }
  ];

  const bestPractices = [
    {
      title: 'Soil Health',
      description: 'Regular soil testing and organic matter addition',
      icon: <TrendingUp className="h-5 w-5 text-earth" />
    },
    {
      title: 'Water Management',
      description: 'Efficient irrigation and moisture monitoring',
      icon: <Droplets className="h-5 w-5 text-sky" />
    },
    {
      title: 'Pest Control',
      description: 'Integrated pest management approach',
      icon: <AlertCircle className="h-5 w-5 text-warning" />
    },
    {
      title: 'Crop Rotation',
      description: 'Systematic rotation to maintain soil fertility',
      icon: <Calendar className="h-5 w-5 text-plant" />
    }
  ];

  useEffect(() => {
    const loadCropAdvisory = async () => {
      try {
        const advisory = await aiService.getCropAdvisory(selectedCrop);
        setCropAdvisory(advisory);
      } catch (error) {
        console.error('Failed to load crop advisory:', error);
      }
    };
    
    loadCropAdvisory();
  }, [selectedCrop]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-plant">Agricultural Advisory Dashboard</h2>
        <Badge variant="outline" className="bg-gradient-plant text-primary-foreground">
          AI Powered
        </Badge>
      </div>

      {/* Weather Widget */}
      <Card className="border-sky/30 bg-gradient-to-r from-sky/10 to-transparent">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Cloud className="h-5 w-5" />
            Current Weather Conditions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center gap-3">
              <Thermometer className="h-8 w-8 text-warning" />
              <div>
                <p className="text-2xl font-bold">{weather.temperature}°C</p>
                <p className="text-sm text-muted-foreground">Temperature</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Droplets className="h-8 w-8 text-sky" />
              <div>
                <p className="text-2xl font-bold">{weather.humidity}%</p>
                <p className="text-sm text-muted-foreground">Humidity</p>
              </div>
            </div>
            <div>
              <p className="font-medium">{weather.condition}</p>
              <p className="text-sm text-muted-foreground">{weather.recommendation}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="crops" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="crops">Crop Advisory</TabsTrigger>
          <TabsTrigger value="seasonal">Seasonal Tips</TabsTrigger>
          <TabsTrigger value="practices">Best Practices</TabsTrigger>
        </TabsList>

        <TabsContent value="crops" className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {crops.map((crop) => (
              <Button
                key={crop.id}
                variant={selectedCrop === crop.id ? 'farmer' : 'outline'}
                onClick={() => setSelectedCrop(crop.id)}
                className="h-auto py-3 flex-col"
              >
                <span className="text-2xl mb-1">{crop.icon}</span>
                <span className="text-sm">{crop.name}</span>
              </Button>
            ))}
          </div>

          {cropAdvisory && (
            <Card className="border-plant/20 shadow-plant">
              <CardHeader>
                <CardTitle className="text-plant">
                  {cropAdvisory.cropType} Growing Guide
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h4 className="font-semibold text-earth mb-3">Current Recommendations</h4>
                  <div className="grid gap-2">
                    {cropAdvisory.recommendations.map((rec, index) => (
                      <div key={index} className="flex items-start gap-2 p-2 bg-plant-light/10 rounded-md">
                        <div className="w-2 h-2 bg-plant rounded-full mt-2 flex-shrink-0" />
                        <p className="text-sm">{rec}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-earth mb-3">Best Practices</h4>
                  <div className="grid gap-2">
                    {cropAdvisory.bestPractices.map((practice, index) => (
                      <div key={index} className="flex items-start gap-2 p-2 bg-earth-light/10 rounded-md">
                        <div className="w-2 h-2 bg-earth rounded-full mt-2 flex-shrink-0" />
                        <p className="text-sm">{practice}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-earth mb-3">Seasonal Guidelines</h4>
                  <div className="grid gap-2">
                    {cropAdvisory.seasonalTips.map((tip, index) => (
                      <div key={index} className="flex items-start gap-2 p-2 bg-accent/10 rounded-md">
                        <div className="w-2 h-2 bg-accent rounded-full mt-2 flex-shrink-0" />
                        <p className="text-sm">{tip}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="seasonal" className="space-y-4">
          <div className="grid gap-4">
            {seasonalTips.map((season, index) => (
              <Card key={index} className="border-earth/20">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-earth">
                    {season.icon}
                    {season.season} Tips
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-2">
                    {season.tips.map((tip, tipIndex) => (
                      <div key={tipIndex} className="flex items-start gap-2 p-2 bg-muted/50 rounded-md">
                        <div className="w-2 h-2 bg-earth rounded-full mt-2 flex-shrink-0" />
                        <p className="text-sm">{tip}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="practices" className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            {bestPractices.map((practice, index) => (
              <Card key={index} className="border-earth/20 hover:shadow-earth transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-3">
                    {practice.icon}
                    <div>
                      <h4 className="font-semibold text-earth mb-2">{practice.title}</h4>
                      <p className="text-sm text-muted-foreground">{practice.description}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};