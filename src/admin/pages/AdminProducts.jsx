import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Trash2, Pencil, Plus, RotateCcw } from "lucide-react";
import toast from "react-hot-toast";
import {
  getProducts,
  removeProduct,
  editProduct,
} from "../../redux/slices/productSlice";
import ProductForm from "../components/ProductForm";

const PER_PAGE = 6;

function AdminProducts() {
  const dispatch = useDispatch();
  const { products, loading, error } = useSelector((state) => state.products);

  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [showTrash, setShowTrash] = useState(false);

  useEffect(() => {
    dispatch(getProducts());

    const interval = setInterval(() => {
      dispatch(getProducts());
    }, 5000);

    return () => clearInterval(interval);
  }, [dispatch]);

  const activeProducts = products.filter(
    (product) => product.isDeleted !== true,
  );

  const deletedProducts = products.filter(
    (product) => product.isDeleted === true,
  );

  const displayedProducts = showTrash ? deletedProducts : activeProducts;

  const totalPages = Math.max(
    1,
    Math.ceil(displayedProducts.length / PER_PAGE),
  );

  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * PER_PAGE;

  const visibleProducts = displayedProducts.slice(start, start + PER_PAGE);

  const openAdd = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (product) => {
    setEditing(product);
    setFormOpen(true);
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`Move "${product.name}" to Trash?`)) return;

    try {
      await dispatch(removeProduct(product.id)).unwrap();
      toast.success("Product moved to Trash");
    } catch {
      toast.error("Could not delete the product");
    }
  };

  const handleRestore = async (product) => {
    try {
      await dispatch(
        editProduct({
          id: product.id,
          changes: { isDeleted: false },
        }),
      ).unwrap();

      toast.success("Product restored successfully");
    } catch {
      toast.error("Could not restore the product");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">
            {showTrash ? "Trash" : "Products"}
          </h1>
          <p className="text-sm text-gray-400">
            {displayedProducts.length} products
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => {
              setShowTrash(!showTrash);
              setPage(1);
              setFormOpen(false);
            }}
            className="flex items-center gap-2 rounded-lg border border-white/20 px-4 py-2"
          >
            <Trash2 size={17} />
            {showTrash
              ? "Back to Products"
              : `Trash (${deletedProducts.length})`}
          </button>

          {!showTrash && (
            <button
              onClick={openAdd}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white"
            >
              <Plus size={17} />
              Add Product
            </button>
          )}
        </div>
      </div>

      {loading && <p>Loading products...</p>}
      {error && <p className="text-red-400">{error}</p>}

      {!loading && visibleProducts.length === 0 && (
        <p className="py-10 text-center text-gray-400">
          {showTrash ? "Trash is empty." : "No products found."}
        </p>
      )}

      {visibleProducts.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-white/10">
          <table className="w-full text-left">
            <thead className="bg-white/5">
              <tr>
                <th className="p-4">Product</th>
                <th className="p-4">Price</th>
                <th className="p-4">Stock</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>

            <tbody>
              {visibleProducts.map((product) => (
                <tr key={product.id} className="border-t border-white/10">
                  <td className="p-4">{product.name}</td>
                  <td className="p-4">{product.price}</td>
                  <td className="p-4">{product.stockQuantity ?? "N/A"}</td>

                  <td className="p-4">
                    {showTrash ? (
                      <button
                        onClick={() => handleRestore(product)}
                        className="flex items-center gap-2 rounded-lg bg-green-600 px-3 py-2 text-white"
                      >
                        <RotateCcw size={16} />
                        Restore
                      </button>
                    ) : (
                      <div className="flex gap-3">
                        <button
                          onClick={() => openEdit(product)}
                          title="Edit product"
                        >
                          <Pencil size={18} />
                        </button>

                        <button
                          onClick={() => handleDelete(product)}
                          title="Move to Trash"
                          className="text-red-400"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {displayedProducts.length > PER_PAGE && (
        <div className="flex items-center justify-center gap-4">
          <button
            disabled={currentPage === 1}
            onClick={() => setPage((previous) => previous - 1)}
            className="rounded-lg border border-white/20 px-4 py-2 disabled:opacity-40"
          >
            Previous
          </button>

          <span>
            Page {currentPage} of {totalPages}
          </span>

          <button
            disabled={currentPage === totalPages}
            onClick={() => setPage((previous) => previous + 1)}
            className="rounded-lg border border-white/20 px-4 py-2 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}

      {formOpen && !showTrash && (
        <ProductForm
          product={editing}
          onClose={() => {
            setFormOpen(false);
            setEditing(null);
          }}
        />
      )}
    </div>
  );
}

export default AdminProducts;
