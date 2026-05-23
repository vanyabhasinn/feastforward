import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Upload, MapPin } from "lucide-react";
import { useDropzone } from "react-dropzone";

export function AddDonationForm() {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    quantity: "",
    expiryTime: "",
    location: "",
  });
  
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { 'image/*': [] },
    multiple: false,
    onDrop: (acceptedFiles) => {
      if (acceptedFiles[0]) {
        const file = acceptedFiles[0];
        const reader = new FileReader();
        reader.onload = () => {
          setUploadedImage(reader.result as string);
        };
        reader.readAsDataURL(file);
      }
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Donation submitted:", formData);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Add Food Donation</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <Label htmlFor="image">Food Image</Label>
            <div
              {...getRootProps()}
              className={`mt-2 border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover-elevate ${
                isDragActive ? 'border-primary bg-primary/5' : 'border-border'
              }`}
              data-testid="input-image-upload"
            >
              <input {...getInputProps()} id="image" />
              {uploadedImage ? (
                <img src={uploadedImage} alt="Preview" className="max-h-48 mx-auto rounded-lg" />
              ) : (
                <div>
                  <Upload className="w-12 h-12 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    {isDragActive ? "Drop image here" : "Drag & drop or click to upload"}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div>
            <Label htmlFor="title">Food Title</Label>
            <Input
              id="title"
              placeholder="e.g., Fresh Sandwiches"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              data-testid="input-title"
            />
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Describe the food items..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
              data-testid="input-description"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="quantity">Quantity</Label>
              <Input
                id="quantity"
                placeholder="e.g., 20 servings"
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                data-testid="input-quantity"
              />
            </div>
            <div>
              <Label htmlFor="expiryTime">Best Before</Label>
              <Input
                id="expiryTime"
                type="datetime-local"
                value={formData.expiryTime}
                onChange={(e) => setFormData({ ...formData, expiryTime: e.target.value })}
                data-testid="input-expiry"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="location">Pickup Location</Label>
            <div className="relative">
              <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="location"
                placeholder="Enter address or select on map"
                className="pl-10"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                data-testid="input-location"
              />
            </div>
          </div>

          <Button type="submit" className="w-full" data-testid="button-submit-donation">
            Post Donation
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
