import Image from 'next/image';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { Asset } from '@/data/mock-data';

type AssetCardProps = {
  asset: Asset;
  isSelected: boolean;
  onSelect: (assetId: string) => void;
};

const riskVariantMap: Record<Asset['risk'], 'destructive' | 'secondary' | 'default'> = {
  High: 'destructive',
  Medium: 'secondary',
  Low: 'default',
};

export function AssetCard({ asset, isSelected, onSelect }: AssetCardProps) {
  return (
    <Card
      className={cn(
        "cursor-pointer transition-all hover:scale-105 hover:shadow-primary/20 hover:shadow-lg",
        isSelected ? "ring-2 ring-primary" : "ring-0"
      )}
      onClick={() => onSelect(asset.id)}
    >
      <CardHeader className="p-0">
        <Image
          src={asset.imageUrl}
          alt={asset.name}
          width={400}
          height={200}
          className="rounded-t-lg object-cover aspect-[2/1]"
          data-ai-hint={asset.imageHint}
        />
      </CardHeader>
      <CardContent className="p-4">
        <div className="flex justify-between items-start">
            <CardTitle className="text-lg font-bold">{asset.name}</CardTitle>
            <Badge variant={riskVariantMap[asset.risk]}>{asset.risk} Risk</Badge>
        </div>
        <CardDescription className="mt-1 text-sm">{asset.description}</CardDescription>
      </CardContent>
    </Card>
  );
}
