'use client';

import { CommunityFormDialog } from '@/components/admin/community-form-dialog';
import { ImageCropDialog } from '@/components/admin/image-crop-dialog';
import { LocationFormDialog } from '@/components/admin/location-form-dialog';
import { OpaPingouAccountCard } from '@/components/admin/opapingou-account-card';
import { AdminPageActions } from '@/components/admin/page-actions';
import { ACCOUNT_REQUIRED_MESSAGE, hasPaidBatch, looksLikeOpaPingouKey } from '@/lib/opapingou-account';
import { ProductFormDialog } from '@/components/admin/product-form-dialog';
import { TalkFormDialog } from '@/components/admin/talk-form-dialog';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Combobox } from '@/components/ui/combobox';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RichTextEditor } from '@/components/ui/rich-text-editor';
import { formatCents, reaisToCents } from '@/lib/money';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { COMMUNITIES_VARIABLES, GET_COMMUNITIES, GET_LOCATIONS } from '@/lib/queries';
import { Community, EventLocation, Product, Talk } from '@/lib/types';
import { useQuery } from '@apollo/client';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Calendar,
  EyeOff,
  ImagePlus,
  Link as LinkIcon,
  Loader2,
  MapPin,
  Plus,
  Share2,
  Trash2,
  Upload,
  User as UserIcon,
  Users,
  Video,
  X,
} from 'lucide-react';
import { useOptionalAdminAccess } from '@/components/admin/admin-guard';
import {
  addableEventCommunities,
  canEditEventCommunities,
  canRemoveEventCommunity,
} from '@/lib/event-communities';
import { UploadError, uploadFiles } from '@/lib/upload';
import Image from 'next/image';
import {
  createEventSchema,
  type CreateEventFormValues,
} from '@/lib/schemas';
import type { EventFormSection } from '@/lib/admin-nav';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';

const EVENT_FORM_ID = 'event-form';

interface EventFormProps {
  initialData?: CreateEventFormValues & {
    id?: string;
    /** REA-55: the event's communities (id, title, slug), so their names always show. */
    communityOptions?: { id: string; title?: string | null; slug?: string | null }[];
  };
  onSubmit: (data: CreateEventFormValues) => Promise<string | undefined>;
  /** Called after "Salvar Evento" saved the event, with its id. */
  onSaved?: (id: string) => void;
  isLoading?: boolean;
  /**
   * The part of the form to show, when the page picks it by URL (the event's sidebar, REA-24).
   * Without it the form shows its own tabs, synced with the URL hash (new event).
   */
  section?: EventFormSection;
  /** Asked to show another part (a validation error is there). Only with `section`. */
  onSectionChange?: (section: EventFormSection) => void;
  /** Whether there are changes not saved yet. */
  onDirtyChange?: (dirty: boolean) => void;
}

// Mock locations - deprecated, now using GET_LOCATIONS
const MOCK_LOCATIONS: { label: string; value: string; data: EventLocation }[] =
  [];

// Mock communities - deprecated, now using GET_COMMUNITIES
const MOCK_COMMUNITIES: {
  label: string;
  value: string;
  data: Partial<Community>;
}[] = [];

export function EventForm({
  initialData,
  onSubmit,
  onSaved,
  isLoading,
  section,
  onSectionChange,
  onDirtyChange,
}: EventFormProps) {
  const router = useRouter();
  const { toast: formToast } = useToast();
  const isEditing = !!initialData?.id;
  const isNew = !initialData?.id;
  // REA-12: key typed before the first save (new event) and whether a saved event can charge.
  const [pendingOpaKey, setPendingOpaKey] = useState('');
  const [hasOpaAccount, setHasOpaAccount] = useState<boolean | null>(isNew ? false : null);

  // Location State
  const [locations, setLocations] = useState(MOCK_LOCATIONS);
  const [selectedLocationId, setSelectedLocationId] = useState<
    string | undefined
  >(initialData?.location?.id);

  const { data: locationsData } = useQuery(GET_LOCATIONS);

  useEffect(() => {
    if (locationsData?.locations?.data) {
      const options = locationsData.locations.data.map((loc: any) => ({
        label: loc.title || 'Sem título',
        value: loc.id,
        data: loc,
      }));
      setLocations(options);

      // If we have initialData and the location is in the list, ensure it's selected
      const initialLocId = initialData?.location?.id;
      if (initialLocId && !selectedLocationId) {
        setSelectedLocationId(initialLocId);
      }
    }
  }, [locationsData, initialData, selectedLocationId]);

  // Community State (REA-55: several communities per event)
  const [communities, setCommunities] = useState(MOCK_COMMUNITIES);
  const [selectedCommunityIds, setSelectedCommunityIds] = useState<string[]>(
    initialData?.communityIds || []
  );

  const { data: communitiesData } = useQuery(GET_COMMUNITIES, { variables: COMMUNITIES_VARIABLES });
  // A community-manager only adds and removes the communities it organizes (the BFF checks it).
  const adminAccess = useOptionalAdminAccess();

  useEffect(() => {
    const all: any[] = communitiesData?.communities?.data || [];
    const own: any[] = (initialData?.communityOptions || []).filter(
      (comm: any) => comm?.id && !all.some(c => c.id === comm.id)
    );
    if (all.length + own.length === 0) return;
    setCommunities(
      [...all, ...own].map((comm: any) => ({
        label: comm.title,
        value: comm.id,
        data: comm,
      }))
    );
  }, [communitiesData, initialData?.communityOptions]);

  useEffect(() => {
    if (initialData?.communityIds) setSelectedCommunityIds(initialData.communityIds);
  }, [initialData?.communityIds]);

  // Talks State
  const [talks, setTalks] = useState<Talk[]>(initialData?.talks || []);

  // Products State
  const [products, setProducts] = useState<Product[]>(
    initialData?.products || []
  );

  useEffect(() => {
    if (initialData?.products) {
      setProducts(initialData.products);
      // Data coming from the server, not an edit: it must not count as an unsaved change.
      syncingRef.current = true;
      form.setValue('products', initialData.products);
      syncingRef.current = false;
    }
  }, [initialData?.products]);

  // Unsaved changes (REA-24): any edit of a field, of the talks, products or cover, until saved.
  const [dirty, setDirty] = useState(false);
  const syncingRef = useRef(false);

  // Image Upload State
  const [coverImagePreview, setCoverImagePreview] = useState<string | null>(
    (initialData as any)?.coverImage || null
  );
  const [coverImageFile, setCoverImageFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Crop Dialog State
  const [cropDialogOpen, setCropDialogOpen] = useState(false);
  const [rawImageSrc, setRawImageSrc] = useState<string | null>(null);

  const handleImageSelect = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) return;
    // Read as data URL and open crop dialog
    const reader = new FileReader();
    reader.onloadend = () => {
      setRawImageSrc(reader.result as string);
      setCropDialogOpen(true);
    };
    reader.readAsDataURL(file);
  }, []);

  const handleCropComplete = useCallback((croppedFile: File, previewUrl: string) => {
    setCoverImageFile(croppedFile);
    setCoverImagePreview(previewUrl);
    setUploadError(null);
    setCropDialogOpen(false);
    setRawImageSrc(null);
    setDirty(true);
  }, []);

  const handleCropClose = useCallback(() => {
    setCropDialogOpen(false);
    setRawImageSrc(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      const file = e.dataTransfer.files?.[0];
      if (file) handleImageSelect(file);
    },
    [handleImageSelect]
  );

  const handleRemoveImage = () => {
    setCoverImagePreview(null);
    setCoverImageFile(null);
    setUploadError(null);
    setDirty(true);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const form = useForm<CreateEventFormValues>({
    resolver: zodResolver(createEventSchema),
    defaultValues: initialData || {
      title: '',
      slug: '',
      start_date: '',
      end_date: '',
      max_slots: 0,
      is_online: false,
      call_link: '',
      unlisted: false,
      share_art_open: false,
      description: [],
      location: undefined,
      communityIds: [],
      talks: [],
      products: [],
    },
  });

  const isOnline = form.watch('is_online');

  useEffect(() => {
    // The subscription also fires on state changes (submitting, validating): only a change in
    // the values counts.
    let seen = JSON.stringify(form.getValues());
    const subscription = form.watch((values) => {
      const next = JSON.stringify(values);
      if (next === seen) return;
      seen = next;
      if (!syncingRef.current) setDirty(true);
    });
    return () => subscription.unsubscribe();
  }, [form]);

  useEffect(() => {
    onDirtyChange?.(dirty);
  }, [dirty, onDirtyChange]);

  // Tabs state: given by the page (`section`) or synced with the URL hash
  const [hashTab, setActiveTabState] = useState<string>('general');
  const activeTab = section ?? hashTab;
  const setActiveTab = (value: string) => {
    if (section) onSectionChange?.(value as EventFormSection);
    else setActiveTabState(value);
  };

  useEffect(() => {
    if (section) return;
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      if (['general', 'schedule', 'products'].includes(hash)) {
        setActiveTab(hash);
      }
    };
    
    // Check initial hash
    handleHashChange();

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [section]);

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    if (!section) window.location.hash = value;
  };

  const generateSlug = () => {
    const title = form.getValues('title');
    const slug = title
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');
    form.setValue('slug', slug);
  };

  const handleAddLocation = (newLocation: EventLocation) => {
    if (newLocation.id) {
      setSelectedLocationId(newLocation.id);
      form.setValue('location', newLocation.id);
    }
  };

  const handleLocationSelect = (id: string) => {
    setSelectedLocationId(id);
    const loc = locations.find(l => l.value === id);
    if (loc) {
      form.setValue('location', loc.data);
    }
  };

  // Community Handlers
  const setCommunityIds = (ids: string[]) => {
    setSelectedCommunityIds(ids);
    form.setValue('communityIds', ids, { shouldDirty: true });
  };

  const handleAddCommunity = (newCommunity: any) => {
    const newOption = {
      label: newCommunity.title,
      value: newCommunity.id,
      data: newCommunity,
    };
    setCommunities(prev => [...prev, newOption]);
    setCommunityIds([...selectedCommunityIds, newCommunity.id]);
  };

  const handleCommunitySelect = (id: string) => {
    if (id && !selectedCommunityIds.includes(id)) setCommunityIds([...selectedCommunityIds, id]);
  };

  const handleCommunityRemove = (id: string) => {
    setCommunityIds(selectedCommunityIds.filter(c => c !== id));
  };

  const canEditCommunities = canEditEventCommunities(adminAccess);
  const addableCommunityOptions = addableEventCommunities(
    adminAccess,
    communities.map(c => ({ ...c, id: c.value })),
    selectedCommunityIds
  );

  // Talk Handlers
  const handleAddTalk = (newTalk: any) => {
    const talkWithId = { ...newTalk, id: newTalk.id || `talk-${Date.now()}` };
    const updatedTalks = [...talks, talkWithId];
    setTalks(updatedTalks);
    form.setValue('talks', updatedTalks);
  };

  const handleRemoveTalk = (id: string) => {
    const updatedTalks = talks.filter(t => t.id !== id);
    setTalks(updatedTalks);
    form.setValue('talks', updatedTalks);
  };

  // Product Handlers
  const handleAddProduct = (newProduct: any) => {
    setProducts(prev => {
      const prod = { ...newProduct, id: newProduct.id || `prod-${Date.now()}` };
      const updatedProducts = [...prev, prod];
      form.setValue('products', updatedProducts);
      return updatedProducts;
    });
  };

  const handleSaveEventForTalk = async (): Promise<string | undefined> => {
    const isValid = await form.trigger();
    if (isValid) {
      const savedId = await onSubmit(form.getValues());
      // Everything but a cover still waiting for upload was saved.
      if (savedId && !coverImageFile) setDirty(false);
      return savedId;
    }
    return undefined;
  };

  const handleFormSubmit = async (data: CreateEventFormValues) => {
    // 0. REA-12: a paid lot needs the event's Opa Pingou account. A saved event must have it
    // (or be legacy); a new one, a key typed in the card, connected right after creation.
    // While the account is still loading (null) the BFF decides.
    const hasKey = looksLikeOpaPingouKey(pendingOpaKey);
    if (hasPaidBatch(data.products as any) && hasOpaAccount === false && !(isNew && hasKey)) {
      formToast({ variant: 'destructive', title: 'Falta a conta Opa Pingou', description: ACCOUNT_REQUIRED_MESSAGE });
      return;
    }
    if (isNew && pendingOpaKey.trim() && !hasKey) {
      formToast({
        variant: 'destructive',
        title: 'Chave do Opa Pingou incompleta',
        description: 'Cole a chave inteira do Opa Pingou: ela começa com opk_live_.',
      });
      return;
    }
    // 1. Upload cover image FIRST if a new file was selected. If it fails the
    // event is not saved, so the admin sees why instead of losing the cover.
    if (coverImageFile) {
      setIsUploading(true);
      setUploadError(null);
      try {
        // DO NOT append ref, refId, field to avoid 500 error when ID is UUID
        data.images = await uploadFiles(coverImageFile);
      } catch (err) {
        const message =
          err instanceof UploadError
            ? err.message
            : 'Não foi possível enviar a imagem de capa.';
        setUploadError(message);
        formToast({
          variant: 'destructive',
          title: 'Erro no upload da capa',
          description: `${message} O evento não foi salvo.`,
        });
        return;
      } finally {
        setIsUploading(false);
      }
    }

    // 2. Submit (the new-event page connects the key right after creating the event)
    const savedId = await onSubmit(
      isNew && hasKey ? ({ ...data, opaPingouApiKey: pendingOpaKey.trim() } as CreateEventFormValues) : data,
    );
    if (savedId) {
      setPendingOpaKey('');
      // The cover is now linked to the event; don't upload it again.
      setCoverImageFile(null);
      setDirty(false);
      onSaved?.(savedId);
    }
  };

  return (
    <Form {...form}>
      <form id={EVENT_FORM_ID} onSubmit={form.handleSubmit(handleFormSubmit, (errors) => {
          // Auto-navigate to the tab that contains the first error
          const generalFields = ['title', 'slug', 'start_date', 'end_date', 'max_slots', 'description', 'location', 'communityIds', 'is_online', 'call_link', 'unlisted', 'share_art_open', 'images'];
          const scheduleFields = ['talks'];
          const productFields = ['products'];
          const errorKeys = Object.keys(errors);
          if (errorKeys.some(k => generalFields.includes(k))) {
            setActiveTab('general');
          } else if (errorKeys.some(k => scheduleFields.includes(k))) {
            setActiveTab('schedule');
          } else if (errorKeys.some(k => productFields.includes(k))) {
            setActiveTab('products');
          }
          const firstError = Object.values(errors)[0];
          formToast({
            variant: 'destructive',
            title: 'Campos obrigatórios',
            description: (firstError as any)?.message || 'Corrija os erros para salvar.',
          });
        })} className="space-y-8">
        <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
          {/* With `section` the event's sidebar is the tab list. */}
          {!section && (
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="general">Geral</TabsTrigger>
              <TabsTrigger value="schedule">Programação</TabsTrigger>
              <TabsTrigger value="products">Produtos & Lotes</TabsTrigger>
            </TabsList>
          )}

          <TabsContent value="general" className="space-y-6 mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Título do Evento</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Ex: Workshop de React"
                        {...field}
                        onChange={e => {
                          field.onChange(e);
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="slug"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Slug (URL amigável)</FormLabel>
                    <div className="flex gap-2">
                      <FormControl>
                        <Input
                          placeholder="ex-workshop-de-react"
                          {...field}
                          disabled={isEditing}
                        />
                      </FormControl>
                      {isEditing ? (
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() =>
                            window.open(
                              `/events/${field.value || initialData?.slug}`,
                              '_blank'
                            )
                          }
                        >
                          Ver página
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          variant="outline"
                          onClick={generateSlug}
                        >
                          Gerar
                        </Button>
                      )}
                    </div>
                    <FormDescription>
                      Url que será usada para acessar o evento.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <FormField
                control={form.control}
                name="start_date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Data de Início</FormLabel>
                    <FormControl>
                      <Input
                        type="datetime-local"
                        className="block"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="end_date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Data de Término</FormLabel>
                    <FormControl>
                      <Input
                        type="datetime-local"
                        className="block"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="max_slots"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Vagas Máximas</FormLabel>
                    <FormControl>
                      <Input type="number" min={1} {...field} value={field.value ?? ''} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Side by side on a wide screen, where the form takes the whole width. */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
            {/* Online Event Section */}
            <div className="space-y-4 rounded-lg border p-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base font-semibold flex items-center gap-2">
                    <Video className="h-4 w-4" />
                    Evento Online
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Ative se o evento será realizado online
                  </p>
                </div>
                <FormField
                  control={form.control}
                  name="is_online"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>

              {isOnline && (
                <FormField
                  control={form.control}
                  name="call_link"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2">
                        <LinkIcon className="h-4 w-4" />
                        Link da Chamada
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="https://meet.google.com/xxx-yyyy-zzz"
                          {...field}
                          value={field.value ?? ''}
                        />
                      </FormControl>
                      <FormDescription>
                        Link do Google Meet, Zoom, ou outra plataforma de videoconferência.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
            </div>

            {/* Listing Visibility Section */}
            <div className="space-y-4 rounded-lg border p-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base font-semibold flex items-center gap-2">
                    <EyeOff className="h-4 w-4" />
                    Evento não listado
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Não aparece na home, na busca nem na página da comunidade.
                    Continua acessível para quem tiver o link direto.
                  </p>
                </div>
                <FormField
                  control={form.control}
                  name="unlisted"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Switch
                          checked={field.value ?? false}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* REA-45: the "eu vou" art (/events/<slug>/arte) also for people who are not signed up. */}
            <div className="space-y-4 rounded-lg border p-4">
              <div className="flex items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <Label
                    htmlFor="share-art-open"
                    className="text-base font-semibold flex items-center gap-2"
                  >
                    <Share2 className="h-4 w-4" />
                    Arte &quot;Eu vou&quot; para quem não está inscrito
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Qualquer pessoa com o link do evento gera a arte, sem
                    precisar de inscrição nem de conta. Desligada, só os
                    inscritos geram.
                  </p>
                </div>
                <FormField
                  control={form.control}
                  name="share_art_open"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Switch
                          id="share-art-open"
                          checked={field.value ?? false}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
            </div>
            </div>

            {/* Cover Image Upload Section (capped: a cover from edge to edge would be huge) */}
            <div className="space-y-4 rounded-lg border p-4 max-w-3xl">
              <Label className="text-base font-semibold flex items-center gap-2">
                <ImagePlus className="h-4 w-4" />
                Imagem de Capa
              </Label>

              {coverImagePreview ? (
                <div className="relative rounded-lg overflow-hidden border">
                  <Image
                    src={coverImagePreview}
                    alt="Capa do evento"
                    width={800}
                    height={400}
                    className="w-full h-48 object-cover"
                    unoptimized
                  />
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="absolute top-2 right-2 bg-black/60 hover:bg-black/80 text-white rounded-full p-1.5 transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragOver(true);
                  }}
                  onDragLeave={() => setIsDragOver(false)}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                    isDragOver
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-primary/50 hover:bg-muted/50'
                  }`}
                >
                  <Upload className="h-8 w-8 mx-auto mb-3 text-muted-foreground" />
                  <p className="text-sm font-medium text-foreground">
                    Clique para selecionar ou arraste uma imagem
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    PNG, JPG ou WebP (recomendado 1200×630)
                  </p>
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleImageSelect(file);
                }}
              />

              {isUploading && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Enviando imagem...
                </div>
              )}

              {uploadError && (
                <p role="alert" className="text-sm font-medium text-destructive">
                  {uploadError}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
            {/* Location Section */}
            <div className="space-y-4 rounded-lg border p-4">
              <div className="flex items-center justify-between">
                <FormLabel className="text-base font-semibold">
                  Local do Evento
                </FormLabel>
                <LocationFormDialog
                  onSave={handleAddLocation}
                  trigger={
                    <Button type="button" variant="outline" size="sm">
                      <Plus className="mr-2 h-4 w-4" />
                      Novo Local
                    </Button>
                  }
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormItem className="flex-1">
                  <FormLabel>Selecionar Local</FormLabel>
                  <Combobox
                    options={locations}
                    value={selectedLocationId}
                    onSelect={handleLocationSelect}
                    placeholder="Selecione um local..."
                  />
                </FormItem>
                {selectedLocationId &&
                  (() => {
                    const loc = locations.find(
                      l => l.value === selectedLocationId
                    )?.data;
                    return loc ? (
                      <div className="text-sm text-muted-foreground pt-8">
                        <div className="flex items-center gap-1">
                          <MapPin className="h-4 w-4" />
                          <span>
                            {loc.city}/{loc.region} - {loc.full_address}
                          </span>
                        </div>
                      </div>
                    ) : null;
                  })()}
              </div>
            </div>

            {/* Community Section (REA-55: one or more) */}
            <div className="space-y-4 rounded-lg border p-4">
              <div className="flex items-center justify-between">
                <FormLabel className="text-base font-semibold">
                  Comunidades
                </FormLabel>
                {canEditCommunities && (!adminAccess || adminAccess.isAdmin) && (
                  <CommunityFormDialog
                    onSave={handleAddCommunity}
                    trigger={
                      <Button type="button" variant="outline" size="sm">
                        <Plus className="mr-2 h-4 w-4" />
                        Nova Comunidade
                      </Button>
                    }
                  />
                )}
              </div>
              <ul className="flex flex-wrap gap-2" aria-label="Comunidades do evento">
                {selectedCommunityIds.length === 0 && (
                  <li className="text-sm text-muted-foreground">Nenhuma comunidade.</li>
                )}
                {selectedCommunityIds.map(id => {
                  const comm = communities.find(c => c.value === id)?.data;
                  const label = comm?.title || 'Comunidade';
                  return (
                    <li
                      key={id}
                      className="flex items-center gap-1 rounded-full border bg-muted/40 py-1 pl-3 pr-1 text-sm"
                    >
                      <Users className="h-3.5 w-3.5 text-muted-foreground" />
                      <span>{label}</span>
                      {canRemoveEventCommunity(adminAccess, id, selectedCommunityIds) ? (
                        <button
                          type="button"
                          className="rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                          aria-label={`Tirar o evento de ${label}`}
                          onClick={() => handleCommunityRemove(id)}
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      ) : (
                        <span className="w-1" />
                      )}
                    </li>
                  );
                })}
              </ul>
              {canEditCommunities ? (
                <FormItem className="md:max-w-md">
                  <FormLabel>Adicionar comunidade</FormLabel>
                  <Combobox
                    key={selectedCommunityIds.join(',')}
                    options={addableCommunityOptions}
                    value={undefined}
                    onSelect={handleCommunitySelect}
                    placeholder="Selecione uma comunidade..."
                    emptyText="Nenhuma comunidade para adicionar."
                  />
                  <p className="text-xs text-muted-foreground">
                    Quem organiza qualquer uma das comunidades gere o evento.
                    {adminAccess && !adminAccess.isAdmin &&
                      ' Você adiciona e tira só as comunidades que organiza.'}
                  </p>
                </FormItem>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Só o admin e os organizadores das comunidades mudam as comunidades do evento.
                </p>
              )}
            </div>
            </div>

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descrição</FormLabel>
                  <FormControl>
                    <RichTextEditor
                      value={Array.isArray(field.value) ? field.value : []}
                      onChange={field.onChange}
                      placeholder="Descreva os detalhes do evento..."
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </TabsContent>

          <TabsContent value="schedule" className="space-y-6 mt-6">
            {/* Talks Section */}
            <div className="space-y-4 rounded-lg border p-4">
              <div className="flex items-center justify-between">
                <FormLabel className="text-base font-semibold">
                  Palestras (Talks)
                </FormLabel>
                <TalkFormDialog
                  onSave={handleAddTalk}
                  eventId={initialData?.id}
                  onSubmitEvent={handleSaveEventForTalk}
                  trigger={
                    <Button type="button" variant="outline" size="sm">
                      <Plus className="mr-2 h-4 w-4" />
                      Nova Palestra
                    </Button>
                  }
                />
              </div>

              {talks.length === 0 ? (
                <div className="text-sm text-muted-foreground text-center py-8 border border-dashed rounded-md">
                  Nenhuma palestra cadastrada.
                </div>
              ) : (
                <div className="grid gap-4">
                  {talks.map(talk => (
                    <div
                      key={talk.id}
                      className="flex items-start justify-between border p-4 rounded-md"
                    >
                      <div>
                        <h4 className="font-semibold">{talk.title}</h4>
                        <p className="text-sm text-muted-foreground">
                          {talk.subtitle}
                        </p>
                        <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                          <Calendar className="h-3 w-3" />
                          <span>{talk.occur_date}</span>
                          {talk.speakers?.map(s => (
                            <div
                              key={s.id}
                              className="flex items-center gap-1 ml-2"
                            >
                              <UserIcon className="h-3 w-3" />
                              <span>{s.name}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <TalkFormDialog
                          onSave={updatedTalk => {
                            const newTalks = talks.map(t =>
                              t.id === talk.id ? updatedTalk : t
                            );
                            setTalks(newTalks);
                            form.setValue('talks', newTalks);
                          }}
                          initialData={talk}
                          eventId={initialData?.id}
                          onSubmitEvent={handleSaveEventForTalk}
                          trigger={
                            <Button variant="ghost" size="sm">
                              Editar
                            </Button>
                          }
                        />
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:text-destructive hover:bg-destructive/10"
                          onClick={() => handleRemoveTalk(talk.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="products" className="space-y-6 mt-6">
            <OpaPingouAccountCard
              eventId={initialData?.id}
              pendingKey={pendingOpaKey}
              onPendingKeyChange={setPendingOpaKey}
              onAccountChange={setHasOpaAccount}
            />

            <div className="space-y-4 rounded-lg border p-4">
              <div className="flex items-center justify-between">
                <FormLabel className="text-base font-semibold">
                  Produtos & Lotes
                </FormLabel>
                <ProductFormDialog
                  onSave={handleAddProduct}
                  trigger={
                    <Button type="button" variant="outline" size="sm">
                      <Plus className="mr-2 h-4 w-4" />
                      Novo Produto
                    </Button>
                  }
                />
              </div>

              {products.length === 0 ? (
                <div className="text-sm text-muted-foreground text-center py-8 border border-dashed rounded-md">
                  Nenhum produto cadastrado.
                </div>
              ) : (
                <div className="grid gap-4">
                  {products.map(product => (
                    <div
                      key={product.id || product.name}
                      className="border p-4 rounded-md"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h4 className="font-semibold flex items-center gap-2">
                            {product.name}
                            {!product.enabled && (
                              <span className="text-xs bg-muted px-2 py-0.5 rounded text-muted-foreground">
                                Inativo
                              </span>
                            )}
                          </h4>
                        </div>
                        <div className="flex items-center gap-2">
                          <ProductFormDialog
                            onSave={updatedProduct => {
                              setProducts(prev => {
                                const newProducts = prev.map(p =>
                                  (p.id || p.name) === (product.id || product.name) ? updatedProduct : p
                                );
                                form.setValue('products', newProducts);
                                return newProducts;
                              });
                            }}
                            initialData={product}
                            trigger={
                              <Button type="button" variant="ghost" size="sm">
                                Editar
                              </Button>
                            }
                          />
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="text-destructive hover:text-destructive hover:bg-destructive/10"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Tem certeza que deseja excluir o produto "{product.name}"? Esta ação removerá o produto e seus lotes do evento imediatamente. (Inscritos existentes não perderão o acesso).
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={async () => {
                                    let latestProducts: any[] = [];
                                    setProducts(prev => {
                                      const updated = prev.filter(
                                        p => (p.id || p.name) !== (product.id || product.name)
                                      );
                                      form.setValue('products', updated);
                                      latestProducts = updated;
                                      return updated;
                                    });
                                    
                                    // Trigger form save immediately by explicit payload construction
                                    setTimeout(async () => {
                                      const currentValues = form.getValues();
                                      await onSubmit({
                                        ...currentValues,
                                        products: latestProducts
                                      });
                                    }, 0);
                                  }}
                                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                >
                                  Excluir
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </div>

                      {product.batches && product.batches.length > 0 ? (
                        <div className="mt-2 space-y-1">
                          {product.batches.map((batch: any, index: number) => (
                            <div
                              key={index}
                              className="text-sm text-muted-foreground flex items-center gap-2"
                            >
                              <div className="w-2 h-2 rounded-full bg-primary/50" />
                              <span>
                                Lote {batch.batch_number}: {formatCents(reaisToCents(batch.value))} (
                                {batch.max_quantity || 'Ilimitado'} un.)
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-xs text-muted-foreground mt-1 italic">
                          Sem lotes configurados
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>

        {/* Page actions: shown in the admin top bar, always in view (hence `form=`). */}
        <AdminPageActions>
          {dirty && isEditing && (
            <p role="status" className="text-sm text-amber-600 dark:text-amber-400 md:mr-1">
              Há alterações não salvas.
            </p>
          )}
          <Button type="button" variant="outline" size="sm" onClick={() => router.back()}>
            Cancelar
          </Button>
          <Button type="submit" size="sm" form={EVENT_FORM_ID} disabled={isLoading}>
            {isLoading ? 'Salvando...' : 'Salvar Evento'}
          </Button>
        </AdminPageActions>
      </form>

      {/* Image Crop Dialog */}
      {rawImageSrc && (
        <ImageCropDialog
          open={cropDialogOpen}
          imageSrc={rawImageSrc}
          onClose={handleCropClose}
          onCropComplete={handleCropComplete}
        />
      )}
    </Form>
  );
}
