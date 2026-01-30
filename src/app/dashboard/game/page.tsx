'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppContext, Investment } from '@/context/AppContext';
import { UserProfileCard } from '@/components/user-profile-card';
import { AssetCard } from '@/components/asset-card';
import { InvestmentPanel } from '@/components/investment-panel';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Progress } from '@/components/ui/progress';
import type { Asset } from '@/data/mock-data';
import { useToast } from '@/hooks/use-toast';

export default function GamePage() {
  const { assets, balance, opponent, setInvestments: setGlobalInvestments } = useAppContext();
  const [selectedAssetIds, setSelectedAssetIds] = useState<string[]>([]);
  const [investments, setInvestments] = useState<Investment[]>([]);
  const router = useRouter();
  const { toast } = useToast();

  const handleSelectAsset = (assetId: string) => {
    setSelectedAssetIds(prev => {
      if (prev.includes(assetId)) {
        // If already selected, do nothing on click (removal is via panel)
        return prev;
      }
      const newSelection = [...prev, assetId];
      if(!investments.find(i => i.assetId === assetId)){
          setInvestments(currentInvestments => [...currentInvestments, { assetId, amount: 0 }]);
      }
      return newSelection;
    });
  };

  const handleRemoveAsset = (assetId: string) => {
    setSelectedAssetIds(prev => prev.filter(id => id !== assetId));
    setInvestments(prev => prev.filter(inv => inv.assetId !== assetId));
  };

  const handleInvestmentChange = (assetId: string, amount: number) => {
    const totalInvested = investments.reduce((sum, inv) => (inv.assetId === assetId ? sum : sum + inv.amount), 0);
    const newAmount = Math.max(0, amount);
    
    if (totalInvested + newAmount > balance) {
        toast({
            variant: "destructive",
            title: "Insufficient Balance",
            description: `You cannot invest more than your available balance of ${new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(balance)}.`,
        });
        return;
    }

    setInvestments(prev => {
      const existing = prev.find(inv => inv.assetId === assetId);
      if (existing) {
        return prev.map(inv => inv.assetId === assetId ? { ...inv, amount: newAmount } : inv);
      }
      return [...prev, { assetId, amount: newAmount }];
    });
  };

  const handleSubmit = () => {
    const totalInvested = investments.reduce((sum, inv) => sum + inv.amount, 0);
    if (totalInvested > balance) {
        toast({
            variant: "destructive",
            title: "Error",
            description: "Total investment exceeds your balance.",
        });
        return;
    }
    if (investments.some(inv => inv.amount <= 0)) {
        toast({
            variant: "destructive",
            title: "Invalid Amount",
            description: "Please enter a valid investment amount for all selected assets.",
        });
        return;
    }

    setGlobalInvestments(investments);
    // TODO: Send to multiplayer service
    console.log("Submitting investments:", investments);
    toast({
        title: "Portfolio Submitted",
        description: "Your investments are locked in. Good luck!",
    })
    router.push('/dashboard/result');
  };

  const selectedAssetsData = selectedAssetIds.map(id => assets.find(a => a.id === id)).filter(Boolean) as Asset[];

  return (
    <div className="h-screen flex flex-col p-4 gap-4">
      <header className="flex justify-between items-center">
        {opponent && <UserProfileCard user={opponent} isOpponent />}
        <div className="text-right">
          <p className="text-sm text-muted-foreground">Remaining Time</p>
          <Progress value={33} className="w-48 my-1" />
          <p className="text-sm text-muted-foreground">Match Ends: 02:45</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-muted-foreground">Available Balance</p>
          <p className="text-2xl font-bold">{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(balance)}</p>
        </div>
      </header>
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-4 min-h-0">
        <div className="lg:col-span-2 min-h-0">
          <ScrollArea className="h-full pr-4">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {assets.map(asset => (
                <AssetCard
                  key={asset.id}
                  asset={asset}
                  isSelected={selectedAssetIds.includes(asset.id)}
                  onSelect={handleSelectAsset}
                />
              ))}
            </div>
          </ScrollArea>
        </div>
        <div className="min-h-0">
            <InvestmentPanel 
                selectedAssets={selectedAssetsData}
                investments={investments}
                onInvestmentChange={handleInvestmentChange}
                onRemoveAsset={handleRemoveAsset}
                onSubmit={handleSubmit}
            />
        </div>
      </div>
    </div>
  );
}
