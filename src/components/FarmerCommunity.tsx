import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { 
  Users, 
  MessageCircle, 
  Heart, 
  Share2, 
  MapPin,
  Clock,
  Leaf,
  Trophy
} from 'lucide-react';

const communityPosts = [
  {
    id: 1,
    author: "Rajesh Kumar",
    location: "Punjab, India",
    time: "2 hours ago",
    content: "Just harvested my wheat crop! Yield is 15% higher than last season thanks to the organic fertilizer recommendations from this app.",
    likes: 24,
    comments: 8,
    category: "Success Story",
    crop: "Wheat"
  },
  {
    id: 2,
    author: "Priya Singh",
    location: "Maharashtra, India",
    time: "4 hours ago",
    content: "Has anyone tried drip irrigation for tomatoes? Looking for advice on water management in this season.",
    likes: 12,
    comments: 15,
    category: "Question",
    crop: "Tomatoes"
  },
  {
    id: 3,
    author: "Amit Patel",
    location: "Gujarat, India",
    time: "1 day ago",
    content: "Cotton prices are looking good this week. Sold at ₹6,200 per quintal at the local mandi.",
    likes: 45,
    comments: 22,
    category: "Market Update",
    crop: "Cotton"
  }
];

export function FarmerCommunity() {
  const [newPost, setNewPost] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Question');

  const handlePostSubmit = () => {
    if (newPost.trim()) {
      // In a real app, this would save to database
      setNewPost('');
    }
  };

  return (
    <div className="space-y-6">
      {/* Community Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-plant text-primary-foreground">
          <CardContent className="p-4 text-center">
            <Users className="h-6 w-6 mx-auto mb-2" />
            <p className="text-lg font-bold">12,456</p>
            <p className="text-xs opacity-90">Active Farmers</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-earth text-primary-foreground">
          <CardContent className="p-4 text-center">
            <MessageCircle className="h-6 w-6 mx-auto mb-2" />
            <p className="text-lg font-bold">8,234</p>
            <p className="text-xs opacity-90">Discussions</p>
          </CardContent>
        </Card>
        <Card className="bg-card border-accent/30">
          <CardContent className="p-4 text-center">
            <Trophy className="h-6 w-6 mx-auto mb-2 text-accent" />
            <p className="text-lg font-bold text-accent">1,567</p>
            <p className="text-xs text-muted-foreground">Success Stories</p>
          </CardContent>
        </Card>
        <Card className="bg-card border-accent/30">
          <CardContent className="p-4 text-center">
            <Leaf className="h-6 w-6 mx-auto mb-2 text-plant" />
            <p className="text-lg font-bold text-plant">45</p>
            <p className="text-xs text-muted-foreground">Crop Types</p>
          </CardContent>
        </Card>
      </div>

      {/* Create New Post */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5" />
            Share with Community
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2 flex-wrap">
            {['Question', 'Success Story', 'Market Update', 'Tip'].map((category) => (
              <Badge
                key={category}
                variant={selectedCategory === category ? "default" : "outline"}
                className="cursor-pointer"
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </Badge>
            ))}
          </div>
          <Textarea
            placeholder="Share your farming experience, ask questions, or provide tips..."
            value={newPost}
            onChange={(e) => setNewPost(e.target.value)}
            className="min-h-20"
          />
          <Button 
            onClick={handlePostSubmit}
            className="w-full bg-plant hover:bg-plant/90"
          >
            Share Post
          </Button>
        </CardContent>
      </Card>

      {/* Community Posts */}
      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-plant">Recent Community Posts</h3>
        {communityPosts.map((post) => (
          <Card key={post.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <Avatar>
                  <AvatarFallback className="bg-plant/20 text-plant">
                    {post.author.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold">{post.author}</p>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <MapPin className="h-3 w-3" />
                        {post.location}
                        <Clock className="h-3 w-3 ml-2" />
                        {post.time}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Badge variant="outline">{post.category}</Badge>
                      <Badge variant="secondary" className="bg-plant/10 text-plant">
                        {post.crop}
                      </Badge>
                    </div>
                  </div>
                  <p className="text-foreground">{post.content}</p>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <button className="flex items-center gap-1 hover:text-red-500 transition-colors">
                      <Heart className="h-4 w-4" />
                      {post.likes}
                    </button>
                    <button className="flex items-center gap-1 hover:text-blue-500 transition-colors">
                      <MessageCircle className="h-4 w-4" />
                      {post.comments}
                    </button>
                    <button className="flex items-center gap-1 hover:text-green-500 transition-colors">
                      <Share2 className="h-4 w-4" />
                      Share
                    </button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}