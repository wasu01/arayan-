import React, { useState } from 'react';
import { Send, MessageCircle, Loader2, Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/enhanced-button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { aiService } from '@/services/aiService';
import { toast } from 'sonner';

interface QuerySystemProps {
  onQuerySubmitted?: (query: string, response: string) => void;
}

interface QueryResponse {
  query: string;
  response: string;
  timestamp: Date;
}

interface VoiceSettings {
  language: string;
  voiceId: string;
}

export const QuerySystem: React.FC<QuerySystemProps> = ({ onQuerySubmitted }) => {
  const [query, setQuery] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [queryHistory, setQueryHistory] = useState<QueryResponse[]>([]);
  const [selectedLanguage, setSelectedLanguage] = useState('english');
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentAudio, setCurrentAudio] = useState<HTMLAudioElement | null>(null);

  const commonQuestions = [
    "How often should I water my tomatoes?",
    "What causes yellow leaves on plants?",
    "When is the best time to plant corn?",
    "How do I prevent pest damage?",
    "What fertilizer should I use for vegetables?"
  ];

  const voiceSettings: Record<string, VoiceSettings> = {
    english: { language: 'en', voiceId: 'pNInz6obpgDQGcFmaJgB' },
    hindi: { language: 'hi', voiceId: 'pNInz6obpgDQGcFmaJgB' },
    kannada: { language: 'kn', voiceId: 'pNInz6obpgDQGcFmaJgB' },
    malayalam: { language: 'ml', voiceId: 'pNInz6obpgDQGcFmaJgB' }
  };

  const handleSubmitQuery = async () => {
    if (!query.trim()) {
      toast.error('Please enter a question');
      return;
    }

    setIsProcessing(true);
    try {
      const response = await aiService.processQuery(query);
      const newQuery: QueryResponse = {
        query: query.trim(),
        response,
        timestamp: new Date()
      };
      
      setQueryHistory(prev => [newQuery, ...prev]);
      onQuerySubmitted?.(query.trim(), response);
      setQuery('');
      toast.success('Query processed successfully');
    } catch (error) {
      console.error('Query processing failed:', error);
      toast.error('Failed to process query. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleQuickQuestion = (question: string) => {
    setQuery(question);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmitQuery();
    }
  };

  const speakResponse = async (text: string) => {
    try {
      setIsPlaying(true);
      
      // Stop current audio if playing
      if (currentAudio) {
        currentAudio.pause();
        currentAudio.currentTime = 0;
      }

      const response = await fetch('https://api.elevenlabs.io/v1/text-to-speech/' + voiceSettings[selectedLanguage].voiceId, {
        method: 'POST',
        headers: {
          'Accept': 'audio/mpeg',
          'Content-Type': 'application/json',
          'xi-api-key': process.env.ELEVENLABS_API_KEY || ''
        },
        body: JSON.stringify({
          text: text,
          model_id: 'eleven_multilingual_v2',
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.5
          }
        })
      });

      if (!response.ok) {
        throw new Error('Voice synthesis failed');
      }

      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);
      const audio = new Audio(audioUrl);
      
      setCurrentAudio(audio);
      
      audio.onended = () => {
        setIsPlaying(false);
        setCurrentAudio(null);
        URL.revokeObjectURL(audioUrl);
      };
      
      audio.onerror = () => {
        setIsPlaying(false);
        setCurrentAudio(null);
        URL.revokeObjectURL(audioUrl);
        toast.error('Voice playback failed');
      };
      
      await audio.play();
      
    } catch (error) {
      console.error('Voice synthesis error:', error);
      setIsPlaying(false);
      toast.error('Voice assistant unavailable');
    }
  };

  const stopSpeaking = () => {
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
      setCurrentAudio(null);
      setIsPlaying(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="border-plant/20 shadow-plant">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-plant">
            <MessageCircle className="h-5 w-5" />
            Ask the AI Farming Assistant
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-4">
            <div className="flex gap-2">
              <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="english">English</SelectItem>
                  <SelectItem value="hindi">हिंदी</SelectItem>
                  <SelectItem value="kannada">ಕನ್ನಡ</SelectItem>
                  <SelectItem value="malayalam">മലയാളം</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <Textarea
              placeholder="Ask any farming question... (e.g., 'How do I treat leaf spots on my tomatoes?')"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyPress={handleKeyPress}
              className="min-h-[100px] resize-none border-plant/20 focus:border-plant"
            />
            
            <Button
              variant="hero"
              onClick={handleSubmitQuery}
              disabled={isProcessing || !query.trim()}
              className="w-full"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4 mr-2" />
                  Submit Question
                </>
              )}
            </Button>
          </div>

          <div>
            <h4 className="font-medium text-earth mb-3">Quick Questions</h4>
            <div className="flex flex-wrap gap-2">
              {commonQuestions.map((question, index) => (
                <Badge
                  key={index}
                  variant="outline"
                  className="cursor-pointer hover:bg-plant-light/20 transition-colors text-xs"
                  onClick={() => handleQuickQuestion(question)}
                >
                  {question}
                </Badge>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {queryHistory.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-earth">Recent Queries</h3>
          {queryHistory.map((item, index) => (
            <Card key={index} className="border-earth/10">
              <CardContent className="pt-4">
                <div className="space-y-3">
                  <div>
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-medium text-plant text-sm">Your Question:</h4>
                      <span className="text-xs text-muted-foreground">
                        {item.timestamp.toLocaleTimeString()}
                      </span>
                    </div>
                    <p className="text-sm bg-plant-light/10 p-3 rounded-md">
                      {item.query}
                    </p>
                  </div>
                  
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-earth text-sm">AI Response:</h4>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => isPlaying ? stopSpeaking() : speakResponse(item.response)}
                        disabled={isProcessing}
                        className="h-8 w-8 p-0"
                      >
                        {isPlaying ? (
                          <VolumeX className="h-4 w-4" />
                        ) : (
                          <Volume2 className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                    <p className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-md">
                      {item.response}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};