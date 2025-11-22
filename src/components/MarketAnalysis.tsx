import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { 
  TrendingUp, 
  TrendingDown, 
  IndianRupee,
  MapPin,
  Calendar,
  Search,
  BarChart3,
  Target
} from 'lucide-react';

const marketData = [
  { name: 'Jan', wheat: 2200, rice: 2800, cotton: 5500, sugarcane: 320 },
  { name: 'Feb', wheat: 2350, rice: 2950, cotton: 5800, sugarcane: 335 },
  { name: 'Mar', wheat: 2400, rice: 3100, cotton: 6200, sugarcane: 340 },
  { name: 'Apr', wheat: 2550, rice: 3200, cotton: 6500, sugarcane: 350 },
  { name: 'May', wheat: 2700, rice: 3400, cotton: 6800, sugarcane: 360 },
  { name: 'Jun', wheat: 2650, rice: 3350, cotton: 6600, sugarcane: 355 },
];

const currentPrices = [
  {
    crop: 'Wheat',
    currentPrice: 2700,
    yesterdayPrice: 2650,
    change: +50,
    changePercent: +1.89,
    market: 'Punjab Mandi',
    demand: 'High'
  },
  {
    crop: 'Rice',
    currentPrice: 3350,
    yesterdayPrice: 3400,
    change: -50,
    changePercent: -1.47,
    market: 'Haryana Mandi',
    demand: 'Medium'
  },
  {
    crop: 'Cotton',
    currentPrice: 6600,
    yesterdayPrice: 6800,
    change: -200,
    changePercent: -2.94,
    market: 'Gujarat Mandi',
    demand: 'Low'
  },
  {
    crop: 'Sugarcane',
    currentPrice: 355,
    yesterdayPrice: 360,
    change: -5,
    changePercent: -1.39,
    market: 'UP Mandi',
    demand: 'High'
  }
];

const predictions = [
  {
    crop: 'Wheat',
    nextWeek: '+3.2%',
    nextMonth: '+8.5%',
    recommendation: 'Hold for better prices',
    confidence: 85
  },
  {
    crop: 'Rice',
    nextWeek: '+1.8%',
    nextMonth: '+5.2%',
    recommendation: 'Good time to sell',
    confidence: 78
  },
  {
    crop: 'Cotton',
    nextWeek: '-2.1%',
    nextMonth: '+2.8%',
    recommendation: 'Wait for market recovery',
    confidence: 72
  }
];

export function MarketAnalysis() {
  const [selectedCrop, setSelectedCrop] = useState('wheat');
  const [selectedRegion, setSelectedRegion] = useState('all');

  return (
    <div className="space-y-6">
      {/* Market Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {currentPrices.map((item) => (
          <Card key={item.crop} className="hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="font-semibold">{item.crop}</h3>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {item.market}
                  </p>
                </div>
                <Badge 
                  variant={item.demand === 'High' ? 'default' : item.demand === 'Medium' ? 'secondary' : 'outline'}
                  className="text-xs"
                >
                  {item.demand}
                </Badge>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-1">
                  <IndianRupee className="h-4 w-4" />
                  <span className="text-lg font-bold">{item.currentPrice}</span>
                  <span className="text-xs text-muted-foreground">/quintal</span>
                </div>
                <div className={`flex items-center gap-1 text-sm ${item.change > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {item.change > 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                  <span>{item.change > 0 ? '+' : ''}{item.change}</span>
                  <span>({item.changePercent > 0 ? '+' : ''}{item.changePercent}%)</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Market Analysis Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Select Crop</label>
              <Select value={selectedCrop} onValueChange={setSelectedCrop}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="wheat">Wheat</SelectItem>
                  <SelectItem value="rice">Rice</SelectItem>
                  <SelectItem value="cotton">Cotton</SelectItem>
                  <SelectItem value="sugarcane">Sugarcane</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Select Region</label>
              <Select value={selectedRegion} onValueChange={setSelectedRegion}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Regions</SelectItem>
                  <SelectItem value="punjab">Punjab</SelectItem>
                  <SelectItem value="haryana">Haryana</SelectItem>
                  <SelectItem value="gujarat">Gujarat</SelectItem>
                  <SelectItem value="up">Uttar Pradesh</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button className="w-full bg-plant hover:bg-plant/90">
                <Search className="h-4 w-4 mr-2" />
                Analyze
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Price Trends Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Price Trends (Last 6 Months)</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={marketData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip 
                formatter={(value, name) => [`₹${value}`, String(name).charAt(0).toUpperCase() + String(name).slice(1)]}
                labelFormatter={(label) => `Month: ${label}`}
              />
              <Line type="monotone" dataKey="wheat" stroke="#22c55e" strokeWidth={2} />
              <Line type="monotone" dataKey="rice" stroke="#3b82f6" strokeWidth={2} />
              <Line type="monotone" dataKey="cotton" stroke="#f59e0b" strokeWidth={2} />
              <Line type="monotone" dataKey="sugarcane" stroke="#8b5cf6" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* AI Predictions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            AI Price Predictions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {predictions.map((pred) => (
              <Card key={pred.crop} className="border-accent/30">
                <CardContent className="p-4">
                  <h4 className="font-semibold text-plant mb-3">{pred.crop}</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Next Week:</span>
                      <span className={`font-medium ${pred.nextWeek.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
                        {pred.nextWeek}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Next Month:</span>
                      <span className={`font-medium ${pred.nextMonth.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
                        {pred.nextMonth}
                      </span>
                    </div>
                    <div className="pt-2 border-t">
                      <p className="text-sm font-medium text-accent">{pred.recommendation}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-muted-foreground">Confidence:</span>
                        <div className="flex-1 bg-muted h-2 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-plant transition-all"
                            style={{ width: `${pred.confidence}%` }}
                          />
                        </div>
                        <span className="text-xs font-medium">{pred.confidence}%</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Market News */}
      <Card>
        <CardHeader>
          <CardTitle>Latest Market News</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="border-l-4 border-plant pl-4">
            <h4 className="font-medium">Government announces minimum support price increase</h4>
            <p className="text-sm text-muted-foreground mt-1">
              MSP for wheat increased by ₹150/quintal for the upcoming season, expected to boost farmer income.
            </p>
            <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
              <Calendar className="h-3 w-3" />
              <span>2 hours ago</span>
            </div>
          </div>
          <div className="border-l-4 border-earth pl-4">
            <h4 className="font-medium">Export demand for rice increases in international markets</h4>
            <p className="text-sm text-muted-foreground mt-1">
              Strong demand from Southeast Asian countries is driving rice prices up by 8% this month.
            </p>
            <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
              <Calendar className="h-3 w-3" />
              <span>1 day ago</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}