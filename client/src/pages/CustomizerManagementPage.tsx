import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Plus, Edit, Trash2, Settings, Upload } from 'lucide-react';
import { getCustomizerOptionsAdmin, createCustomizerOption, updateCustomizerOption, deleteCustomizerOption, CustomizerOption } from '@/api/customizer';
import { useToast } from '@/hooks/useToast';

const OPTION_TYPES = [
  { value: 'glass', label: 'Glass Container' },
  { value: 'grass', label: 'Grass Type' },
  { value: 'ground', label: 'Ground/Substrate' },
  { value: 'smallPlants', label: 'Small Plants' },
  { value: 'largePlants', label: 'Large/Focal Plant' },
  { value: 'rocks', label: 'Rock Types' }
];

interface OptionFormData {
  name: string;
  type: string;
  price: string;
  description: string;
  available: boolean;
  image: File | null;
}

export const CustomizerManagementPage: React.FC = () => {
  const [options, setOptions] = useState<CustomizerOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingOption, setEditingOption] = useState<CustomizerOption | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState<OptionFormData>({
    name: '',
    type: '',
    price: '',
    description: '',
    available: true,
    image: null
  });
  const { toast } = useToast();

  useEffect(() => {
    console.log('CustomizerManagementPage: Component mounted, loading options...');
    loadOptions();
  }, []);

  const loadOptions = async () => {
    try {
      console.log('CustomizerManagementPage: Starting to load options...');
      setLoading(true);
      const response = await getCustomizerOptionsAdmin();
      console.log('CustomizerManagementPage: Received options response:', response);
      console.log('CustomizerManagementPage: Number of options received:', response.options?.length || 0);
      setOptions(response.options);
      console.log('CustomizerManagementPage: Options state updated');
    } catch (error) {
      console.error('CustomizerManagementPage: Error loading customizer options:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to load customizer options",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
      console.log('CustomizerManagementPage: Loading completed');
    }
  };

  const handleOpenDialog = (option?: CustomizerOption) => {
    console.log('CustomizerManagementPage: Opening dialog for option:', option ? option.name : 'new option');
    if (option) {
      setEditingOption(option);
      setFormData({
        name: option.name,
        type: option.type,
        price: option.price.toString(),
        description: option.description || '',
        available: option.available ?? true,
        image: null
      });
      console.log('CustomizerManagementPage: Form data set for editing:', {
        name: option.name,
        type: option.type,
        price: option.price.toString(),
        available: option.available
      });
    } else {
      setEditingOption(null);
      setFormData({
        name: '',
        type: '',
        price: '',
        description: '',
        available: true,
        image: null
      });
      console.log('CustomizerManagementPage: Form data reset for new option');
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    console.log('CustomizerManagementPage: Closing dialog');
    setDialogOpen(false);
    setEditingOption(null);
    setFormData({
      name: '',
      type: '',
      price: '',
      description: '',
      available: true,
      image: null
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('CustomizerManagementPage: Form submitted with data:', formData);

    if (!formData.name.trim() || !formData.type || !formData.price) {
      console.log('CustomizerManagementPage: Form validation failed - missing required fields');
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    if (!editingOption && !formData.image) {
      console.log('CustomizerManagementPage: Form validation failed - no image for new option');
      toast({
        title: "Error",
        description: "Please select an image for the new option",
        variant: "destructive",
      });
      return;
    }

    try {
      console.log('CustomizerManagementPage: Starting form submission...');
      setSubmitting(true);

      const submitData = new FormData();
      submitData.append('name', formData.name.trim());
      submitData.append('type', formData.type);
      submitData.append('price', formData.price);
      submitData.append('description', formData.description);
      submitData.append('available', formData.available.toString());

      if (formData.image) {
        submitData.append('image', formData.image);
        console.log('CustomizerManagementPage: Image file added to form data:', formData.image.name);
      }

      console.log('CustomizerManagementPage: FormData prepared for submission');

      if (editingOption) {
        console.log('CustomizerManagementPage: Updating existing option:', editingOption._id);
        await updateCustomizerOption(editingOption._id, submitData);
        console.log('CustomizerManagementPage: Option updated successfully');
        toast({
          title: "Success",
          description: "Customizer option updated successfully",
        });
      } else {
        console.log('CustomizerManagementPage: Creating new option');
        await createCustomizerOption(submitData);
        console.log('CustomizerManagementPage: Option created successfully');
        toast({
          title: "Success",
          description: "Customizer option created successfully",
        });
      }

      handleCloseDialog();
      console.log('CustomizerManagementPage: Reloading options after successful submission');
      await loadOptions();
    } catch (error) {
      console.error('CustomizerManagementPage: Error saving customizer option:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to save customizer option",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
      console.log('CustomizerManagementPage: Form submission completed');
    }
  };

  const handleDelete = async (option: CustomizerOption) => {
    try {
      console.log('CustomizerManagementPage: Deleting option:', option.name, 'ID:', option._id);
      await deleteCustomizerOption(option._id);
      console.log('CustomizerManagementPage: Option deleted successfully');
      toast({
        title: "Success",
        description: "Customizer option deleted successfully",
      });
      console.log('CustomizerManagementPage: Reloading options after deletion');
      await loadOptions();
    } catch (error) {
      console.error('CustomizerManagementPage: Error deleting customizer option:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete customizer option",
        variant: "destructive",
      });
    }
  };

  const getTypeLabel = (type: string) => {
    const typeObj = OPTION_TYPES.find(t => t.value === type);
    return typeObj ? typeObj.label : type;
  };

  if (loading) {
    console.log('CustomizerManagementPage: Rendering loading state');
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50/30 to-emerald-50/30 dark:from-green-950/30 dark:to-emerald-950/30 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-xl text-muted-foreground">Loading customizer options...</p>
        </div>
      </div>
    );
  }

  console.log('CustomizerManagementPage: Rendering main content with', options.length, 'options');

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50/30 to-emerald-50/30 dark:from-green-950/30 dark:to-emerald-950/30">
      <div className="container mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2 flex items-center gap-3">
              <Settings className="w-10 h-10 text-green-600" />
              Customizer Options Management
            </h1>
            <p className="text-xl text-muted-foreground">
              Manage terrarium customizer options and components
            </p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => handleOpenDialog()} className="bg-green-600 hover:bg-green-700">
                <Plus className="w-4 h-4 mr-2" />
                Add New Option
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-white dark:bg-gray-900 max-w-2xl">
              <DialogHeader>
                <DialogTitle>
                  {editingOption ? 'Edit Customizer Option' : 'Add New Customizer Option'}
                </DialogTitle>
                <DialogDescription>
                  {editingOption ? 'Update the customizer option details below.' : 'Fill in the details to create a new customizer option.'}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Name *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => {
                        console.log('CustomizerManagementPage: Name field changed to:', e.target.value);
                        setFormData(prev => ({ ...prev, name: e.target.value }));
                      }}
                      placeholder="Enter option name"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="type">Type *</Label>
                    <Select
                      value={formData.type}
                      onValueChange={(value) => {
                        console.log('CustomizerManagementPage: Type field changed to:', value);
                        setFormData(prev => ({ ...prev, type: value }));
                      }}
                      required
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select option type" />
                      </SelectTrigger>
                      <SelectContent>
                        {OPTION_TYPES.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="price">Price *</Label>
                    <Input
                      id="price"
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.price}
                      onChange={(e) => {
                        console.log('CustomizerManagementPage: Price field changed to:', e.target.value);
                        setFormData(prev => ({ ...prev, price: e.target.value }));
                      }}
                      placeholder="0.00"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="available" className="flex items-center gap-2">
                      Available
                      <Switch
                        id="available"
                        checked={formData.available}
                        onCheckedChange={(checked) => {
                          console.log('CustomizerManagementPage: Available field changed to:', checked);
                          setFormData(prev => ({ ...prev, available: checked }));
                        }}
                      />
                    </Label>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => {
                      console.log('CustomizerManagementPage: Description field changed');
                      setFormData(prev => ({ ...prev, description: e.target.value }));
                    }}
                    placeholder="Enter option description"
                    rows={3}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="image">
                    Image {!editingOption && '*'}
                  </Label>
                  <Input
                    id="image"
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0] || null;
                      console.log('CustomizerManagementPage: Image field changed, file:', file ? file.name : 'none');
                      setFormData(prev => ({ ...prev, image: file }));
                    }}
                    required={!editingOption}
                  />
                  {editingOption && (
                    <p className="text-sm text-muted-foreground">
                      Leave empty to keep current image
                    </p>
                  )}
                </div>

                <DialogFooter>
                  <Button type="button" variant="outline" onClick={handleCloseDialog}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={submitting}>
                    <Upload className="w-4 h-4 mr-2" />
                    {submitting ? 'Saving...' : (editingOption ? 'Update Option' : 'Create Option')}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Options Table */}
        <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>Customizer Options</CardTitle>
            <CardDescription>
              Manage all available options for the terrarium customizer
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Image</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {options.map((option) => (
                    <TableRow key={option._id}>
                      <TableCell>
                        <img
                          src={option.image}
                          alt={option.name}
                          className="w-12 h-12 object-cover rounded-lg"
                          onError={(e) => {
                            console.log('CustomizerManagementPage: Image failed to load for option:', option.name, 'URL:', option.image);
                            // Fallback to a working image if the original fails
                            const target = e.target as HTMLImageElement;
                            target.src = 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=200&h=200&fit=crop';
                          }}
                        />
                      </TableCell>
                      <TableCell className="font-medium">{option.name}</TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {getTypeLabel(option.type)}
                        </Badge>
                      </TableCell>
                      <TableCell>${option.price.toFixed(2)}</TableCell>
                      <TableCell>
                        <Badge variant={option.available ? "default" : "secondary"}>
                          {option.available ? "Available" : "Unavailable"}
                        </Badge>
                      </TableCell>
                      <TableCell className="max-w-xs truncate">
                        {option.description || 'No description'}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              console.log('CustomizerManagementPage: Edit button clicked for option:', option.name);
                              handleOpenDialog(option);
                            }}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="outline" size="sm" className="text-destructive hover:text-destructive">
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent className="bg-white dark:bg-gray-900">
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete Customizer Option</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to delete "{option.name}"? This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => {
                                    console.log('CustomizerManagementPage: Delete confirmed for option:', option.name);
                                    handleDelete(option);
                                  }}
                                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                >
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {options.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  No customizer options found. Add some options to get started.
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};