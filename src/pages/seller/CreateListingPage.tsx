import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useNavigate } from "react-router-dom";
import { Card, CardBody, CardHeader, CardTitle } from "../../components/ui/Card";
import Button, { LinkButton } from "../../components/ui/Button";
import { Input, Textarea, Checkbox, Select } from "../../components/ui/Field";
import { useCategories, useCreateListing } from "../../hooks/queries";
import { ErrorState, Spinner } from "../../components/ui/States";

const schema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  categoryId: z.string().min(1, "Please select a category"),
  shortDescription: z.string().min(10, "Provide a brief summary for the listing card"),
  longDescription: z.string().optional(),
  askingPrice: z.string().min(1, "Enter a price").refine((v) => Number(v) >= 0, "Price cannot be negative"),
  priceNegotiable: z.boolean(),
  transferable: z.boolean().refine((v) => v, { message: "You must confirm the asset is transferable" }),
});

type FormValues = z.infer<typeof schema>;

export default function CreateListingPage() {
  const navigate = useNavigate();
  const { data: catData, isPending: loadingCats } = useCategories();
  const createListing = useCreateListing();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { askingPrice: "0", priceNegotiable: false, transferable: false },
  });

  const onSubmit = async (values: FormValues) => {
    try {
      await createListing.mutateAsync({
        ...values,
        askingPrice: Number(values.askingPrice),
      });
      navigate("/seller/listings");
    } catch {
      // Handled by mutation error state
    }
  };

  if (loadingCats) return <div className="p-20"><Spinner label="Loading categories…" /></div>;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-ink">New Listing</h1>
          <p className="mt-1 text-sm text-muted">Provide accurate details to ensure a fast verification process.</p>
        </div>
        <LinkButton to="/seller" variant="outline" size="sm">Cancel</LinkButton>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Asset Information</CardTitle>
        </CardHeader>
        <CardBody>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {createListing.isError && (
              <ErrorState message="Could not create listing. Please check your inputs and try again." />
            )}

            <Input
              label="Listing Title"
              placeholder="e.g. AcmeSaaS - Analytics Platform for Shopify"
              error={errors.title?.message}
              {...register("title")}
            />

            <Select
              label="Category"
              error={errors.categoryId?.message}
              {...register("categoryId")}
            >
              <option value="">Select a category</option>
              {catData?.categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </Select>

            <Textarea
              label="Short Description"
              hint="Shown in search results. Max 150 characters."
              rows={2}
              error={errors.shortDescription?.message}
              {...register("shortDescription")}
            />

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <Input
                label="Asking Price (USD)"
                type="number"
                step="0.01"
                error={errors.askingPrice?.message}
                {...register("askingPrice")}
              />
              <div className="pt-8">
                <Checkbox label="Price is negotiable" {...register("priceNegotiable")} />
              </div>
            </div>

            <div className="rounded-lg bg-slate-50 p-4">
              <Checkbox
                label="I confirm this asset is transferable to a new owner"
                error={errors.transferable?.message}
                {...register("transferable")}
              />
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" loading={createListing.isPending} size="lg" className="w-full sm:w-auto">
                Submit for verification
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>
    </div>
  );
}
