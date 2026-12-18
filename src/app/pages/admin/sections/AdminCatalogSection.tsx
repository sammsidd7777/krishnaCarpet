import { useMemo, useState, type FormEvent } from 'react';
import { Trash2, Plus, Pencil, Search, X, Eye, Upload, MapPin } from 'lucide-react';
import { BeforeAfterSlider } from '../components/BeforeAfterSlider';
import { EmptyState, LoadingSkeleton, Modal, StatusBadge } from '../components/AdminUI';
import {
  useCreateBeforeAfterMutation,
  useCreateCategoryMutation,
  useCreateProductMutation,
  useCreateProjectMutation,
  useDeleteBeforeAfterMutation,
  useDeleteCategoryMutation,
  useDeleteProductMutation,
  useDeleteProjectMutation,
  useGetAdminBeforeAfterQuery,
  useGetAdminCategoriesQuery,
  useGetAdminProductsQuery,
  useGetAdminProjectsQuery,
  useUpdateBeforeAfterMutation,
  useUpdateCategoryMutation,
  useUpdateProductMutation,
  useUpdateProjectMutation,
} from '../../../../store/api/baseApi';

export function AdminCatalogSection({
  tab,
}: {
  tab: 'products' | 'categories' | 'before-after' | 'projects';
}) {
  const { data: catRes } = useGetAdminCategoriesQuery();
  const { data: prodRes } = useGetAdminProductsQuery();
  const { data: baRes, isLoading: baLoading } = useGetAdminBeforeAfterQuery();
  const { data: projRes } = useGetAdminProjectsQuery();

  const [createCategory] = useCreateCategoryMutation();
  const [updateCategory] = useUpdateCategoryMutation();
  const [deleteCategory] = useDeleteCategoryMutation();

  const [createProduct] = useCreateProductMutation();
  const [updateProduct] = useUpdateProductMutation();
  const [deleteProduct] = useDeleteProductMutation();

  const [createBeforeAfter] = useCreateBeforeAfterMutation();
  const [updateBeforeAfter] = useUpdateBeforeAfterMutation();
  const [deleteBeforeAfter] = useDeleteBeforeAfterMutation();

  const [createProject] = useCreateProjectMutation();
  const [updateProject] = useUpdateProjectMutation();
  const [deleteProject] = useDeleteProjectMutation();

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Category form state
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catOrder, setCatOrder] = useState('0');
  const [catFile, setCatFile] = useState<File | null>(null);

  // Product form state
  const [prodName, setProdName] = useState('');
  const [prodSku, setProdSku] = useState('');
  const [prodCategory, setProdCategory] = useState('');
  const [prodSubcategory, setProdSubcategory] = useState('');
  const [prodShortDesc, setProdShortDesc] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodBrand, setProdBrand] = useState('');
  const [prodMaterial, setProdMaterial] = useState('');
  const [prodRollWidth, setProdRollWidth] = useState('');
  const [prodWidth, setProdWidth] = useState('');
  const [prodLength, setProdLength] = useState('');
  const [prodTileSize, setProdTileSize] = useState('');
  const [prodBacking, setProdBacking] = useState('');
  const [prodInstallType, setProdInstallType] = useState('');
  const [prodThickness, setProdThickness] = useState('');
  const [prodColor, setProdColor] = useState('');
  const [prodPattern, setProdPattern] = useState('');
  const [prodTexture, setProdTexture] = useState('');
  const [prodSizes, setProdSizes] = useState('');
  const [prodFeatures, setProdFeatures] = useState('');
  const [prodApplications, setProdApplications] = useState('');
  const [prodSeoTitle, setProdSeoTitle] = useState('');
  const [prodSeoDesc, setProdSeoDesc] = useState('');
  const [prodSpecs, setProdSpecs] = useState<{ label: string; value: string; unit: string }[]>([]);
  const [prodFeatured, setProdFeatured] = useState(false);
  const [prodFiles, setProdFiles] = useState<FileList | null>(null);

  // Product filter & edit state
  const [prodSearch, setProdSearch] = useState('');
  const [prodFilterCat, setProdFilterCat] = useState('');
  const [prodFilterStatus, setProdFilterStatus] = useState<'all' | 'published' | 'draft'>('all');
  const [editingProduct, setEditingProduct] = useState<any | null>(null);
  const [editImages, setEditImages] = useState<string[]>([]);
  const [editNewFiles, setEditNewFiles] = useState<FileList | null>(null);
  const [viewingSpecsId, setViewingSpecsId] = useState<string | null>(null);

  // Before/After form state
  const [baTitle, setBaTitle] = useState('');
  const [baDesc, setBaDesc] = useState('');
  const [baCats, setBaCats] = useState('Residential');
  const [baLoc, setBaLoc] = useState('');
  const [baCarpetType, setBaCarpetType] = useState('');
  const [baBefore, setBaBefore] = useState<File | null>(null);
  const [baAfter, setBaAfter] = useState<File | null>(null);
  const [editingBa, setEditingBa] = useState<any | null>(null);
  const [editBaBefore, setEditBaBefore] = useState<File | null>(null);
  const [editBaAfter, setEditBaAfter] = useState<File | null>(null);

  // Project form state
  const [projTitle, setProjTitle] = useState('');
  const [projDesc, setProjDesc] = useState('');
  const [projCat, setProjCat] = useState('Commercial');
  const [projClientType, setProjClientType] = useState<'Residential' | 'Commercial'>('Commercial');
  const [projLoc, setProjLoc] = useState('');
  const [projFloorType, setProjFloorType] = useState('');
  const [projDate, setProjDate] = useState(new Date().toISOString().slice(0, 10));
  const [projFiles, setProjFiles] = useState<FileList | null>(null);

  const categories = catRes?.data || [];
  const products = prodRes?.data || [];
  const beforeAfters = baRes?.data || [];
  const projects = projRes?.data || [];

  const filteredProducts = useMemo(() => {
    const q = prodSearch.trim().toLowerCase();
    return products.filter((p: any) => {
      if (prodFilterCat && (p.category?._id || p.category) !== prodFilterCat) return false;
      if (prodFilterStatus === 'published' && !p.isPublished) return false;
      if (prodFilterStatus === 'draft' && p.isPublished) return false;
      if (!q) return true;
      return (
        p.name?.toLowerCase().includes(q) ||
        p.sku?.toLowerCase().includes(q) ||
        p.material?.toLowerCase().includes(q) ||
        p.brand?.toLowerCase().includes(q) ||
        p.subcategory?.toLowerCase().includes(q)
      );
    });
  }, [products, prodSearch, prodFilterCat, prodFilterStatus]);

  const handleCreateCategory = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const fd = new FormData();
      fd.append('name', catName);
      fd.append('description', catDesc);
      fd.append('displayOrder', catOrder);
      if (catFile) fd.append('image', catFile);
      await createCategory(fd).unwrap();
      setCatName('');
      setCatDesc('');
      setCatOrder('0');
      setCatFile(null);
      setSuccessMsg('Category created.');
    } catch (err: any) {
      setErrorMsg(err?.data?.message || 'Failed to create category');
    }
  };

  const handleCreateProduct = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const fd = new FormData();
      fd.append('name', prodName);
      if (prodSku.trim()) fd.append('sku', prodSku.trim().toUpperCase());
      fd.append('category', prodCategory);
      fd.append('subcategory', prodSubcategory);
      fd.append('shortDescription', prodShortDesc);
      fd.append('description', prodDesc);
      fd.append('brand', prodBrand);
      fd.append('material', prodMaterial);
      fd.append('width', prodWidth);
      fd.append('length', prodLength);
      fd.append('rollWidth', prodRollWidth);
      fd.append('tileSize', prodTileSize);
      fd.append('backing', prodBacking);
      fd.append('installationType', prodInstallType);
      fd.append('thickness', prodThickness);
      fd.append('color', prodColor);
      fd.append('pattern', prodPattern);
      fd.append('texture', prodTexture);
      fd.append('availableSizes', prodSizes);
      fd.append('features', prodFeatures);
      fd.append('applications', prodApplications);
      fd.append('seoTitle', prodSeoTitle);
      fd.append('seoDescription', prodSeoDesc);
      fd.append('specifications', JSON.stringify(prodSpecs.filter((s) => s.label && s.value)));
      fd.append('isFeatured', String(prodFeatured));
      if (prodFiles) {
        Array.from(prodFiles).forEach((f) => fd.append('images', f));
      }
      await createProduct(fd).unwrap();
      setProdName('');
      setProdSku('');
      setProdSubcategory('');
      setProdShortDesc('');
      setProdDesc('');
      setProdBrand('');
      setProdMaterial('');
      setProdWidth('');
      setProdLength('');
      setProdRollWidth('');
      setProdTileSize('');
      setProdBacking('');
      setProdInstallType('');
      setProdThickness('');
      setProdColor('');
      setProdPattern('');
      setProdTexture('');
      setProdSizes('');
      setProdFeatures('');
      setProdApplications('');
      setProdSeoTitle('');
      setProdSeoDesc('');
      setProdSpecs([]);
      setProdFiles(null);
      setSuccessMsg('Product created.');
    } catch (err: any) {
      setErrorMsg(err?.data?.message || 'Failed to create product');
    }
  };

  const openEditProduct = (p: any) => {
    setEditingProduct({
      _id: p._id,
      name: p.name || '',
      sku: p.sku || '',
      category: p.category?._id || p.category || '',
      subcategory: p.subcategory || '',
      shortDescription: p.shortDescription || '',
      description: p.description || '',
      brand: p.brand || '',
      material: p.material || '',
      color: p.color || '',
      pattern: p.pattern || '',
      texture: p.texture || '',
      width: p.width || '',
      length: p.length || '',
      rollWidth: p.rollWidth || '',
      tileSize: p.tileSize || '',
      backing: p.backing || '',
      installationType: p.installationType || '',
      thickness: Array.isArray(p.thickness) ? p.thickness.join(', ') : p.thickness || '',
      availableSizes: Array.isArray(p.availableSizes) ? p.availableSizes.join(', ') : '',
      features: Array.isArray(p.features) ? p.features.join(', ') : '',
      applications: Array.isArray(p.applications) ? p.applications.join(', ') : '',
      seoTitle: p.seoTitle || '',
      seoDescription: p.seoDescription || '',
      specifications: Array.isArray(p.specifications) ? p.specifications : [],
      isFeatured: Boolean(p.isFeatured),
      isPublished: p.isPublished !== false,
    });
    setEditImages(Array.isArray(p.images) ? p.images : []);
    setEditNewFiles(null);
  };

  const handleSaveEditProduct = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const fd = new FormData();
      fd.append('name', editingProduct.name);
      fd.append('sku', editingProduct.sku);
      fd.append('category', editingProduct.category);
      fd.append('subcategory', editingProduct.subcategory);
      fd.append('shortDescription', editingProduct.shortDescription);
      fd.append('description', editingProduct.description);
      fd.append('brand', editingProduct.brand);
      fd.append('material', editingProduct.material);
      fd.append('color', editingProduct.color);
      fd.append('pattern', editingProduct.pattern);
      fd.append('texture', editingProduct.texture);
      fd.append('width', editingProduct.width);
      fd.append('length', editingProduct.length);
      fd.append('rollWidth', editingProduct.rollWidth);
      fd.append('tileSize', editingProduct.tileSize);
      fd.append('backing', editingProduct.backing);
      fd.append('installationType', editingProduct.installationType);
      fd.append('thickness', editingProduct.thickness);
      fd.append('availableSizes', editingProduct.availableSizes);
      fd.append('features', editingProduct.features);
      fd.append('applications', editingProduct.applications);
      fd.append('seoTitle', editingProduct.seoTitle);
      fd.append('seoDescription', editingProduct.seoDescription);
      fd.append(
        'specifications',
        JSON.stringify((editingProduct.specifications || []).filter((s: any) => s.label && s.value))
      );
      fd.append('isFeatured', String(editingProduct.isFeatured));
      fd.append('isPublished', String(editingProduct.isPublished));
      fd.append('images', JSON.stringify(editImages));
      if (editNewFiles) {
        Array.from(editNewFiles).forEach((f) => fd.append('images', f));
      }
      await updateProduct({ id: editingProduct._id, body: fd }).unwrap();
      setEditingProduct(null);
      setSuccessMsg('Product updated.');
    } catch (err: any) {
      setErrorMsg(err?.data?.message || 'Failed to update product');
    }
  };

  const handleReplaceImage = async (product: any, imgIndex: number, file: File) => {
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const kept = (product.images || []).filter((_: string, i: number) => i !== imgIndex);
      const fd = new FormData();
      fd.append('images', JSON.stringify(kept));
      fd.append('images', file);
      const res = await updateProduct({ id: product._id, body: fd }).unwrap();
      if (editingProduct?._id === product._id && res?.data?.images) {
        setEditImages(res.data.images);
      }
      setSuccessMsg('Image replaced.');
    } catch (err: any) {
      setErrorMsg(err?.data?.message || 'Failed to replace image');
    }
  };

  const handleCreateBeforeAfter = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const fd = new FormData();
      fd.append('title', baTitle);
      fd.append('description', baDesc);
      fd.append('categories', baCats);
      fd.append('location', baLoc);
      fd.append('carpetType', baCarpetType);
      if (baBefore) fd.append('beforeImage', baBefore);
      if (baAfter) fd.append('afterImage', baAfter);
      await createBeforeAfter(fd).unwrap();
      setBaTitle('');
      setBaDesc('');
      setBaLoc('');
      setBaCarpetType('');
      setBaBefore(null);
      setBaAfter(null);
      setSuccessMsg('Transformation added.');
    } catch (err: any) {
      setErrorMsg(err?.data?.message || 'Failed to add transformation');
    }
  };

  const handleSaveEditBa = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingBa) return;
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const fd = new FormData();
      fd.append('title', editingBa.title);
      fd.append('description', editingBa.description);
      fd.append('categories', editingBa.categories);
      fd.append('location', editingBa.location);
      fd.append('carpetType', editingBa.carpetType || '');
      fd.append('isPublished', String(editingBa.isPublished));
      if (editBaBefore) fd.append('beforeImage', editBaBefore);
      if (editBaAfter) fd.append('afterImage', editBaAfter);
      await updateBeforeAfter({ id: editingBa._id, body: fd }).unwrap();
      setEditingBa(null);
      setEditBaBefore(null);
      setEditBaAfter(null);
      setSuccessMsg('Transformation updated.');
    } catch (err: any) {
      setErrorMsg(err?.data?.message || 'Failed to update transformation');
    }
  };

  const handleCreateProject = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const fd = new FormData();
      fd.append('title', projTitle);
      fd.append('description', projDesc);
      fd.append('category', projCat);
      fd.append('clientType', projClientType);
      fd.append('location', projLoc);
      fd.append('carpetOrFlooringType', projFloorType);
      fd.append('completionDate', projDate);
      if (projFiles) {
        Array.from(projFiles).forEach((f) => fd.append('images', f));
      }
      await createProject(fd).unwrap();
      setProjTitle('');
      setProjDesc('');
      setProjLoc('');
      setProjFloorType('');
      setProjFiles(null);
      setSuccessMsg('Project created.');
    } catch (err: any) {
      setErrorMsg(err?.data?.message || 'Failed to create project');
    }
  };

  return (
    <div className="space-y-6">
      {errorMsg && <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-xs text-red-700">{errorMsg}</div>}
      {successMsg && (
        <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-700">{successMsg}</div>
      )}

      {tab === 'categories' && (
        <>
          <form
            onSubmit={handleCreateCategory}
            className="rounded-xl border border-[#E8E6DF] bg-white p-5 space-y-3"
          >
            <h3 className="text-base font-semibold text-[#242424]">Add Category</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <input
                type="text"
                required
                placeholder="Category Name *"
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
              />
              <input
                type="number"
                placeholder="Display Order"
                value={catOrder}
                onChange={(e) => setCatOrder(e.target.value)}
                className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
              />
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setCatFile(e.target.files?.[0] || null)}
                className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-1.5 text-xs text-[#4A4A4A]"
              />
              <button
                type="submit"
                className="rounded-lg bg-[#F8D65C] hover:bg-[#E9BD38] px-4 py-2 text-sm font-semibold text-[#242424]"
              >
                Create Category
              </button>
            </div>
            <input
              type="text"
              placeholder="Description"
              value={catDesc}
              onChange={(e) => setCatDesc(e.target.value)}
              className="w-full rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
            />
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((cat: any) => (
              <div key={cat._id} className="rounded-xl border border-[#E8E6DF] bg-white p-4 space-y-2">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-semibold text-[#242424]">{cat.name}</h4>
                    <p className="text-xs text-[#777777]">
                      Order: {cat.displayOrder} • {cat.productCount || 0} products
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const fd = new FormData();
                        fd.append('isEnabled', String(!cat.isEnabled));
                        updateCategory({ id: cat._id, body: fd });
                      }}
                      className={`rounded px-2 py-1 text-xs ${
                        cat.isEnabled ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-[#F8F7F2] border border-[#E8E6DF] text-[#777777]'
                      }`}
                    >
                      {cat.isEnabled ? 'Enabled' : 'Disabled'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        deleteCategory({ id: cat._id })
                          .unwrap()
                          .catch((err) => setErrorMsg(err?.data?.message || 'Cannot delete'))
                      }
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                {cat.description && <p className="text-xs text-[#777777]">{cat.description}</p>}
              </div>
            ))}
          </div>
        </>
      )}

      {tab === 'products' && (
        <>
          <form
            onSubmit={handleCreateProduct}
            className="rounded-xl border border-[#E8E6DF] bg-white p-5 space-y-3"
          >
            <h3 className="text-base font-semibold text-[#242424]">Add Showcase Product</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input
                type="text"
                required
                placeholder="Product Name *"
                value={prodName}
                onChange={(e) => setProdName(e.target.value)}
                className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
              />
              <select
                required
                value={prodCategory}
                onChange={(e) => setProdCategory(e.target.value)}
                className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
              >
                <option value="">Select Category *</option>
                {categories.map((c: any) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Brand"
                value={prodBrand}
                onChange={(e) => setProdBrand(e.target.value)}
                className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
              />
              <input
                type="text"
                placeholder="Material"
                value={prodMaterial}
                onChange={(e) => setProdMaterial(e.target.value)}
                className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
              />
              <input
                type="text"
                placeholder="Roll Width (e.g. 4m)"
                value={prodRollWidth}
                onChange={(e) => setProdRollWidth(e.target.value)}
                className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
              />
              <input
                type="text"
                placeholder="Thickness (comma-sep: 8mm, 10mm)"
                value={prodThickness}
                onChange={(e) => setProdThickness(e.target.value)}
                className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
              />
              <input
                type="text"
                placeholder="Color"
                value={prodColor}
                onChange={(e) => setProdColor(e.target.value)}
                className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
              />
              <input
                type="text"
                placeholder="Pattern"
                value={prodPattern}
                onChange={(e) => setProdPattern(e.target.value)}
                className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
              />
              <input
                type="text"
                placeholder="Texture"
                value={prodTexture}
                onChange={(e) => setProdTexture(e.target.value)}
                className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input
                type="text"
                placeholder="SKU (e.g. KC-CT-002)"
                value={prodSku}
                onChange={(e) => setProdSku(e.target.value)}
                className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
              />
              <input
                type="text"
                placeholder="Subcategory"
                value={prodSubcategory}
                onChange={(e) => setProdSubcategory(e.target.value)}
                className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
              />
              <input
                type="text"
                placeholder="Installation Type"
                value={prodInstallType}
                onChange={(e) => setProdInstallType(e.target.value)}
                className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
              />
              <input
                type="text"
                placeholder="Width (e.g. 500 mm)"
                value={prodWidth}
                onChange={(e) => setProdWidth(e.target.value)}
                className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
              />
              <input
                type="text"
                placeholder="Length (e.g. 500 mm)"
                value={prodLength}
                onChange={(e) => setProdLength(e.target.value)}
                className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
              />
              <input
                type="text"
                placeholder="Tile Size / Backing"
                value={prodTileSize}
                onChange={(e) => setProdTileSize(e.target.value)}
                className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
              />
              <input
                type="text"
                placeholder="Backing"
                value={prodBacking}
                onChange={(e) => setProdBacking(e.target.value)}
                className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
              />
              <input
                type="text"
                placeholder="Features (comma-separated)"
                value={prodFeatures}
                onChange={(e) => setProdFeatures(e.target.value)}
                className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
              />
              <input
                type="text"
                placeholder="Applications (comma-separated)"
                value={prodApplications}
                onChange={(e) => setProdApplications(e.target.value)}
                className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Short Description"
                value={prodShortDesc}
                onChange={(e) => setProdShortDesc(e.target.value)}
                className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
              />
              <input
                type="text"
                placeholder="SEO Title"
                value={prodSeoTitle}
                onChange={(e) => setProdSeoTitle(e.target.value)}
                className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Available Sizes (comma-separated)"
                value={prodSizes}
                onChange={(e) => setProdSizes(e.target.value)}
                className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
              />
              <input
                type="file"
                multiple
                required
                accept="image/*"
                onChange={(e) => setProdFiles(e.target.files)}
                className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-1.5 text-xs text-[#4A4A4A]"
              />
            </div>

            <textarea
              required
              rows={2}
              placeholder="Product Description *"
              value={prodDesc}
              onChange={(e) => setProdDesc(e.target.value)}
              className="w-full rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
            />

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#777777]">Dynamic Specifications</span>
                <button
                  type="button"
                  onClick={() => setProdSpecs((s) => [...s, { label: '', value: '', unit: '' }])}
                  className="inline-flex items-center gap-1 text-xs text-[#242424]"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Spec
                </button>
              </div>
              {prodSpecs.map((spec, idx) => (
                <div key={idx} className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    placeholder="Label (e.g. Pile Weight)"
                    value={spec.label}
                    onChange={(e) =>
                      setProdSpecs((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, label: e.target.value } : x))
                      )
                    }
                    className="rounded border border-[#E8E6DF] bg-[#F8F7F2] px-2 py-1 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Value"
                    value={spec.value}
                    onChange={(e) =>
                      setProdSpecs((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, value: e.target.value } : x))
                      )
                    }
                    className="rounded border border-[#E8E6DF] bg-[#F8F7F2] px-2 py-1 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Unit (optional)"
                    value={spec.unit}
                    onChange={(e) =>
                      setProdSpecs((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, unit: e.target.value } : x))
                      )
                    }
                    className="rounded border border-[#E8E6DF] bg-[#F8F7F2] px-2 py-1 text-xs"
                  />
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-xs text-[#4A4A4A]">
                <input
                  type="checkbox"
                  checked={prodFeatured}
                  onChange={(e) => setProdFeatured(e.target.checked)}
                />
                Featured Product
              </label>
              <button
                type="submit"
                className="rounded-lg bg-[#F8D65C] hover:bg-[#E9BD38] px-5 py-2 text-sm font-semibold text-[#242424]"
              >
                Save Product
              </button>
            </div>
          </form>

          {/* Search & Filter Bar */}
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#E8E6DF] bg-white p-4">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#777777]" />
              <input
                type="text"
                placeholder="Search products by name, SKU, material..."
                value={prodSearch}
                onChange={(e) => setProdSearch(e.target.value)}
                className="w-full rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] pl-9 pr-3 py-2 text-sm text-[#242424]"
              />
            </div>
            <select
              value={prodFilterCat}
              onChange={(e) => setProdFilterCat(e.target.value)}
              className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
            >
              <option value="">All Categories ({products.length})</option>
              {categories.map((c: any) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
            <select
              value={prodFilterStatus}
              onChange={(e) => setProdFilterStatus(e.target.value as any)}
              className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
            >
              <option value="all">All Status</option>
              <option value="published">Active / Published</option>
              <option value="draft">Inactive / Draft</option>
            </select>
            <span className="text-xs text-[#777777]">
              Showing {filteredProducts.length} of {products.length}
            </span>
          </div>

          {/* Edit Product Modal */}
          {editingProduct && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#F8F7F2] p-4 overflow-y-auto">
              <form
                onSubmit={handleSaveEditProduct}
                className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#E8E6DF] bg-white p-6 space-y-4"
              >
                <div className="flex items-center justify-between border-b border-[#E8E6DF] pb-3">
                  <h3 className="text-lg font-semibold text-[#242424]">Edit Product: {editingProduct.name}</h3>
                  <button
                    type="button"
                    onClick={() => setEditingProduct(null)}
                    className="text-[#777777] hover:text-[#242424]"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Product Name *"
                    value={editingProduct.name}
                    onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                    className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
                  />
                  <input
                    type="text"
                    placeholder="SKU"
                    value={editingProduct.sku}
                    onChange={(e) => setEditingProduct({ ...editingProduct, sku: e.target.value })}
                    className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
                  />
                  <select
                    required
                    value={editingProduct.category}
                    onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                    className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
                  >
                    <option value="">Select Category *</option>
                    {categories.map((c: any) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    placeholder="Subcategory"
                    value={editingProduct.subcategory}
                    onChange={(e) => setEditingProduct({ ...editingProduct, subcategory: e.target.value })}
                    className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
                  />
                  <input
                    type="text"
                    placeholder="Material"
                    value={editingProduct.material}
                    onChange={(e) => setEditingProduct({ ...editingProduct, material: e.target.value })}
                    className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
                  />
                  <input
                    type="text"
                    placeholder="Color"
                    value={editingProduct.color}
                    onChange={(e) => setEditingProduct({ ...editingProduct, color: e.target.value })}
                    className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
                  />
                  <input
                    type="text"
                    placeholder="Thickness"
                    value={editingProduct.thickness}
                    onChange={(e) => setEditingProduct({ ...editingProduct, thickness: e.target.value })}
                    className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
                  />
                  <input
                    type="text"
                    placeholder="Width"
                    value={editingProduct.width}
                    onChange={(e) => setEditingProduct({ ...editingProduct, width: e.target.value })}
                    className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
                  />
                  <input
                    type="text"
                    placeholder="Length"
                    value={editingProduct.length}
                    onChange={(e) => setEditingProduct({ ...editingProduct, length: e.target.value })}
                    className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
                  />
                  <input
                    type="text"
                    placeholder="Roll Width"
                    value={editingProduct.rollWidth}
                    onChange={(e) => setEditingProduct({ ...editingProduct, rollWidth: e.target.value })}
                    className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
                  />
                  <input
                    type="text"
                    placeholder="Tile Size"
                    value={editingProduct.tileSize}
                    onChange={(e) => setEditingProduct({ ...editingProduct, tileSize: e.target.value })}
                    className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
                  />
                  <input
                    type="text"
                    placeholder="Backing"
                    value={editingProduct.backing}
                    onChange={(e) => setEditingProduct({ ...editingProduct, backing: e.target.value })}
                    className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
                  />
                  <input
                    type="text"
                    placeholder="Installation Type"
                    value={editingProduct.installationType}
                    onChange={(e) => setEditingProduct({ ...editingProduct, installationType: e.target.value })}
                    className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
                  />
                  <input
                    type="text"
                    placeholder="Features (comma-sep)"
                    value={editingProduct.features}
                    onChange={(e) => setEditingProduct({ ...editingProduct, features: e.target.value })}
                    className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424] md:col-span-2"
                  />
                </div>

                <input
                  type="text"
                  placeholder="Applications (comma-sep)"
                  value={editingProduct.applications}
                  onChange={(e) => setEditingProduct({ ...editingProduct, applications: e.target.value })}
                  className="w-full rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
                />
                <input
                  type="text"
                  placeholder="Short Description"
                  value={editingProduct.shortDescription}
                  onChange={(e) => setEditingProduct({ ...editingProduct, shortDescription: e.target.value })}
                  className="w-full rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
                />
                <textarea
                  rows={3}
                  required
                  placeholder="Detailed Description *"
                  value={editingProduct.description}
                  onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                  className="w-full rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
                />

                {/* Image Management */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-[#4A4A4A]">
                      Product Images ({editImages.length})
                    </span>
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded bg-[#F8F7F2] border border-[#E8E6DF] px-2.5 py-1 text-xs text-[#242424] hover:bg-white/20">
                      <Upload className="h-3.5 w-3.5" /> Add More Images
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => setEditNewFiles(e.target.files)}
                      />
                    </label>
                  </div>
                  {editNewFiles && editNewFiles.length > 0 && (
                    <p className="text-xs text-[#242424]">
                      {editNewFiles.length} new image(s) queued for upload on save.
                    </p>
                  )}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {editImages.map((imgUrl, idx) => (
                      <div key={idx} className="relative rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] p-1.5">
                        <img
                          src={imgUrl}
                          alt={`Product ${idx + 1}`}
                          className="h-24 w-full rounded object-cover"
                        />
                        <div className="mt-1.5 flex items-center justify-between gap-1 text-[11px]">
                          <label className="cursor-pointer rounded bg-[#F8F7F2] border border-[#E8E6DF] px-2 py-0.5 text-[#242424] hover:bg-white/20">
                            Replace
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) handleReplaceImage(editingProduct, idx, f);
                              }}
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() => setEditImages((prev) => prev.filter((_, i) => i !== idx))}
                            className="rounded bg-red-50 border border-red-200 px-2 py-0.5 text-red-600 hover:bg-red-500/30"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E8E6DF]">
                  <div className="flex items-center gap-4 text-xs text-[#4A4A4A]">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={editingProduct.isFeatured}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, isFeatured: e.target.checked })
                        }
                      />
                      Featured
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={editingProduct.isPublished}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, isPublished: e.target.checked })
                        }
                      />
                      Active / Published
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingProduct(null)}
                      className="rounded-lg border border-[#E8E6DF] px-4 py-2 text-xs text-[#4A4A4A]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded-lg bg-[#F8D65C] hover:bg-[#E9BD38] px-5 py-2 text-xs font-semibold text-[#242424]"
                    >
                      Save Changes
                    </button>
                  </div>
                </div>
              </form>
            </div>
          )}

          <div className="space-y-3">
            {filteredProducts.map((p: any) => (
              <div
                key={p._id}
                className="rounded-xl border border-[#E8E6DF] bg-white p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    {p.images?.[0] && (
                      <img
                        src={p.images[0]}
                        alt={p.name}
                        className="h-14 w-14 rounded-lg object-cover border border-[#E8E6DF]"
                      />
                    )}
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium text-[#242424]">{p.name}</h4>
                        {p.sku && (
                          <span className="rounded bg-[#F8F7F2] border border-[#E8E6DF] px-1.5 py-0.5 text-[10px] font-mono text-[#242424]">
                            {p.sku}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#777777]">
                        {p.category?.name} • {p.images?.length || 0} images • {p.viewCount || 0} views •{' '}
                        {p.enquiryCount || 0} enquiries
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setViewingSpecsId((id) => (id === p._id ? null : p._id))}
                      className="inline-flex items-center gap-1 rounded bg-[#F8F7F2] border border-[#E8E6DF] px-2.5 py-1 text-xs text-[#242424] hover:bg-white/20"
                    >
                      <Eye className="h-3.5 w-3.5" /> Specs
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditProduct(p)}
                      className="inline-flex items-center gap-1 rounded bg-[#F8F7F2] border border-[#E8E6DF] px-2.5 py-1 text-xs text-[#242424] hover:bg-white/20"
                    >
                      <Pencil className="h-3.5 w-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const fd = new FormData();
                        fd.append('isFeatured', String(!p.isFeatured));
                        updateProduct({ id: p._id, body: fd });
                      }}
                      className={`rounded px-2.5 py-1 text-xs ${
                        p.isFeatured ? 'bg-[#F8D65C] hover:bg-[#E9BD38] text-[#242424]' : 'bg-[#F8F7F2] border border-[#E8E6DF] text-[#4A4A4A]'
                      }`}
                    >
                      {p.isFeatured ? 'Featured' : 'Standard'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const fd = new FormData();
                        fd.append('isPublished', String(!p.isPublished));
                        updateProduct({ id: p._id, body: fd });
                      }}
                      className={`rounded px-2.5 py-1 text-xs ${
                        p.isPublished ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-[#F8F7F2] border border-[#E8E6DF] text-[#777777]'
                      }`}
                    >
                      {p.isPublished ? 'Active' : 'Inactive'}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteProduct(p._id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {viewingSpecsId === p._id && (
                  <div className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] p-3 text-xs text-[#4A4A4A] grid grid-cols-2 md:grid-cols-4 gap-2">
                    {p.material && (
                      <div>
                        <span className="text-[#777777]">Material:</span> {p.material}
                      </div>
                    )}
                    {p.color && (
                      <div>
                        <span className="text-[#777777]">Colour:</span> {p.color}
                      </div>
                    )}
                    {p.thickness?.length > 0 && (
                      <div>
                        <span className="text-[#777777]">Thickness:</span> {p.thickness.join(', ')}
                      </div>
                    )}
                    {p.backing && (
                      <div>
                        <span className="text-[#777777]">Backing:</span> {p.backing}
                      </div>
                    )}
                    {p.installationType && (
                      <div>
                        <span className="text-[#777777]">Installation:</span> {p.installationType}
                      </div>
                    )}
                    {(p.specifications || []).map((s: any, idx: number) => (
                      <div key={idx}>
                        <span className="text-[#777777]">{s.label}:</span> {s.value} {s.unit}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}

      {tab === 'before-after' && (
        <>
          <form
            onSubmit={handleCreateBeforeAfter}
            className="rounded-xl border border-[#E8E6DF] bg-white p-5 space-y-3"
          >
            <h3 className="text-base font-semibold text-[#242424]">Add Before & After Transformation</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <input
                type="text"
                required
                placeholder="Project Title *"
                value={baTitle}
                onChange={(e) => setBaTitle(e.target.value)}
                className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
              />
              <input
                type="text"
                placeholder="Categories (Residential, Commercial, Office, Hotel)"
                value={baCats}
                onChange={(e) => setBaCats(e.target.value)}
                className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
              />
              <input
                type="text"
                placeholder="Location (optional)"
                value={baLoc}
                onChange={(e) => setBaLoc(e.target.value)}
                className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
              />
              <input
                type="text"
                placeholder="Carpet / Flooring Type"
                value={baCarpetType}
                onChange={(e) => setBaCarpetType(e.target.value)}
                className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
              />
            </div>
            <textarea
              required
              rows={2}
              placeholder="Description *"
              value={baDesc}
              onChange={(e) => setBaDesc(e.target.value)}
              className="w-full rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <label className="text-xs text-[#777777]">
                Before Image *
                <input
                  type="file"
                  required
                  accept="image/*"
                  onChange={(e) => setBaBefore(e.target.files?.[0] || null)}
                  className="mt-1 block w-full rounded border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-1.5 text-xs"
                />
              </label>
              <label className="text-xs text-[#777777]">
                After Image *
                <input
                  type="file"
                  required
                  accept="image/*"
                  onChange={(e) => setBaAfter(e.target.files?.[0] || null)}
                  className="mt-1 block w-full rounded border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-1.5 text-xs"
                />
              </label>
            </div>
            <button
              type="submit"
              className="rounded-lg bg-[#F8D65C] hover:bg-[#E9BD38] px-5 py-2 text-sm font-semibold text-[#242424]"
            >
              Add Transformation
            </button>
          </form>

          <Modal
            open={Boolean(editingBa)}
            onClose={() => setEditingBa(null)}
            title={`Edit Transformation: ${editingBa?.title || ''}`}
          >
            {editingBa && (
              <form onSubmit={handleSaveEditBa} className="space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Title *"
                    value={editingBa.title}
                    onChange={(e) => setEditingBa({ ...editingBa, title: e.target.value })}
                    className="rounded-xl border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
                  />
                  <input
                    type="text"
                    placeholder="Categories (comma-sep)"
                    value={editingBa.categories}
                    onChange={(e) => setEditingBa({ ...editingBa, categories: e.target.value })}
                    className="rounded-xl border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
                  />
                  <input
                    type="text"
                    placeholder="Location"
                    value={editingBa.location}
                    onChange={(e) => setEditingBa({ ...editingBa, location: e.target.value })}
                    className="rounded-xl border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
                  />
                  <input
                    type="text"
                    placeholder="Carpet / Flooring Type"
                    value={editingBa.carpetType || ''}
                    onChange={(e) => setEditingBa({ ...editingBa, carpetType: e.target.value })}
                    className="rounded-xl border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
                  />
                </div>
                <textarea
                  required
                  rows={3}
                  value={editingBa.description}
                  onChange={(e) => setEditingBa({ ...editingBa, description: e.target.value })}
                  className="w-full rounded-xl border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-[#777777]">
                  <label>
                    Replace Before Image (optional)
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setEditBaBefore(e.target.files?.[0] || null)}
                      className="mt-1 block w-full rounded-xl border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-1.5"
                    />
                  </label>
                  <label>
                    Replace After Image (optional)
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setEditBaAfter(e.target.files?.[0] || null)}
                      className="mt-1 block w-full rounded-xl border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-1.5"
                    />
                  </label>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <label className="flex items-center gap-2 text-xs text-[#242424]">
                    <input
                      type="checkbox"
                      checked={editingBa.isPublished}
                      onChange={(e) => setEditingBa({ ...editingBa, isPublished: e.target.checked })}
                    />
                    Active / Visible on Website
                  </label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingBa(null)}
                      className="rounded-full border border-[#E8E6DF] px-4 py-2 text-xs text-[#777777]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded-full bg-[#F8D65C] px-5 py-2 text-xs font-semibold text-[#242424] hover:bg-[#E9BD38]"
                    >
                      Save Changes
                    </button>
                  </div>
                </div>
              </form>
            )}
          </Modal>

          {baLoading ? (
            <LoadingSkeleton rows={4} />
          ) : beforeAfters.length === 0 ? (
            <EmptyState
              title="No Before & After Transformations"
              description="Add your first transformation above to display it in the gallery."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {beforeAfters.map((item: any) => (
                <div
                  key={item._id}
                  className="rounded-2xl border border-[#E8E6DF] bg-white p-5 space-y-4 shadow-sm"
                >
                  <BeforeAfterSlider
                    beforeImage={item.beforeImage}
                    afterImage={item.afterImage}
                    title={item.title}
                    heightClass="h-56"
                  />

                  <div className="space-y-2">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h4 className="font-semibold text-[#242424]">{item.title}</h4>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          {(item.categories || []).map((cat: string, idx: number) => (
                            <StatusBadge key={idx} label={cat} tone="accent" />
                          ))}
                          {item.location && (
                            <span className="inline-flex items-center gap-1 text-[11px] text-[#777777]">
                              <MapPin className="h-3 w-3" /> {item.location}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            const fd = new FormData();
                            fd.append('isPublished', String(!item.isPublished));
                            updateBeforeAfter({ id: item._id, body: fd });
                          }}
                          className={`rounded-full px-3 py-1 text-[11px] font-medium border ${
                            item.isPublished
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-[#F8F7F2] text-[#777777] border-[#E8E6DF]'
                          }`}
                        >
                          {item.isPublished ? 'Active' : 'Inactive'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setEditingBa({
                              _id: item._id,
                              title: item.title,
                              description: item.description,
                              categories: Array.isArray(item.categories)
                                ? item.categories.join(', ')
                                : '',
                              location: item.location || '',
                              carpetType: item.carpetType || '',
                              isPublished: item.isPublished !== false,
                            })
                          }
                          className="rounded-full border border-[#E8E6DF] bg-[#F8F7F2] p-1.5 text-[#242424] hover:border-[#E9BD38]"
                          title="Edit"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteBeforeAfter(item._id)}
                          className="rounded-full border border-red-200 bg-red-50 p-1.5 text-red-600 hover:bg-red-100"
                          title="Delete"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <p className="text-xs text-[#777777] line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                    <div className="flex items-center justify-between text-[11px] text-[#777777] pt-1 border-t border-[#E8E6DF]">
                      <span>{item.carpetType || 'Custom Installation'}</span>
                      <span>
                        {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : ''}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {tab === 'projects' && (
        <>
          <form
            onSubmit={handleCreateProject}
            className="rounded-xl border border-[#E8E6DF] bg-white p-5 space-y-3"
          >
            <h3 className="text-base font-semibold text-[#242424]">Add Completed Project</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input
                type="text"
                required
                placeholder="Project Title *"
                value={projTitle}
                onChange={(e) => setProjTitle(e.target.value)}
                className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
              />
              <input
                type="text"
                required
                placeholder="Project Category *"
                value={projCat}
                onChange={(e) => setProjCat(e.target.value)}
                className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
              />
              <select
                value={projClientType}
                onChange={(e) => setProjClientType(e.target.value as 'Residential' | 'Commercial')}
                className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
              >
                <option value="Commercial">Commercial</option>
                <option value="Residential">Residential</option>
              </select>
              <input
                type="text"
                required
                placeholder="Location *"
                value={projLoc}
                onChange={(e) => setProjLoc(e.target.value)}
                className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
              />
              <input
                type="text"
                placeholder="Carpet / Flooring Type"
                value={projFloorType}
                onChange={(e) => setProjFloorType(e.target.value)}
                className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
              />
              <input
                type="date"
                required
                value={projDate}
                onChange={(e) => setProjDate(e.target.value)}
                className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
              />
            </div>
            <textarea
              required
              rows={2}
              placeholder="Project Description *"
              value={projDesc}
              onChange={(e) => setProjDesc(e.target.value)}
              className="w-full rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-2 text-sm text-[#242424]"
            />
            <div className="flex items-center justify-between gap-3">
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={(e) => setProjFiles(e.target.files)}
                className="rounded-lg border border-[#E8E6DF] bg-[#F8F7F2] px-3 py-1.5 text-xs text-[#4A4A4A]"
              />
              <button
                type="submit"
                className="rounded-lg bg-[#F8D65C] hover:bg-[#E9BD38] px-5 py-2 text-sm font-semibold text-[#242424]"
              >
                Save Project
              </button>
            </div>
          </form>

          <div className="space-y-3">
            {projects.map((proj: any) => (
              <div
                key={proj._id}
                className="flex items-center justify-between rounded-xl border border-[#E8E6DF] bg-white p-4"
              >
                <div>
                  <h4 className="font-medium text-[#242424]">{proj.title}</h4>
                  <p className="text-xs text-[#777777]">
                    {proj.clientType} • {proj.location} • {proj.category}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const fd = new FormData();
                      fd.append('isPublished', String(!proj.isPublished));
                      updateProject({ id: proj._id, body: fd });
                    }}
                    className="rounded bg-[#F8F7F2] border border-[#E8E6DF] px-2.5 py-1 text-xs"
                  >
                    {proj.isPublished ? 'Published' : 'Draft'}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteProject(proj._id)}
                    className="text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
