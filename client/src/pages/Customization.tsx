import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { type TombstoneDesign, type Customizations } from "@shared/schema";
import { calculatePricing, formatPrice, type PricingBreakdown } from "@/lib/pricing";
import { frontImages, threeDImages, type DesignId } from "@/assets/newDesignImages";
import { ImageModal, useImageModal } from "@/components/ImageModal";
import { useLanguage } from "@/contexts/LanguageContext";

// Import customization images
import EngravedNameImage from '@assets/image_1758030741988.png';
import EngravedPillarsImage from '@assets/image_1758030809291.png';
import PolishedBackImage from '@assets/image_1758030839926.png';

interface CustomizationPageProps {
  designId: string;
}

export default function Customization({ designId }: CustomizationPageProps) {
  const [, setLocation] = useLocation();
  const { isOpen, imageSrc, imageAlt, openModal, closeModal } = useImageModal();
  const { t } = useLanguage();
  const [customizations, setCustomizations] = useState<Customizations>({
    engravedName: false,
    engravedPillars: false,
    polishedBack: false,
    couponCode: '',
    deliveryMethod: 'factory-pickup',
  });

  const { data: design } = useQuery<TombstoneDesign>({
    queryKey: ["/api/designs", designId],
  });

  const [pricing, setPricing] = useState<PricingBreakdown | null>(null);

  // Load saved customizations from sessionStorage when navigating back
  useEffect(() => {
    const savedCustomizations = sessionStorage.getItem('customizations');
    if (savedCustomizations) {
      try {
        const parsedCustomizations = JSON.parse(savedCustomizations);
        setCustomizations(parsedCustomizations);
      } catch (error) {
        console.log('Error loading saved customizations:', error);
      }
    }
  }, []);

  useEffect(() => {
    if (design) {
      const newPricing = calculatePricing(design.basePrice, customizations);
      setPricing(newPricing);
    }
  }, [design, customizations]);

  const handleCustomizationChange = (field: keyof Customizations, checked: boolean) => {
    setCustomizations(prev => {
      const updated = {
        ...prev,
        [field]: checked,
      };
      // Clear engravingColor if engravedName is unchecked
      if (field === 'engravedName' && !checked) {
        updated.engravingColor = undefined;
      }
      return updated;
    });
  };

  const handleEngravingColorChange = (value: "white" | "gold" | "silver") => {
    setCustomizations(prev => ({
      ...prev,
      engravingColor: value,
    }));
  };

  const handleCouponChange = (value: string) => {
    setCustomizations(prev => ({
      ...prev,
      couponCode: value,
    }));
  };

  const handleDeliveryMethodChange = (value: "factory-pickup" | "delivery" | "installation") => {
    setCustomizations(prev => ({
      ...prev,
      deliveryMethod: value,
    }));
  };

  const proceedToCustomerDetails = () => {
    // Store customization state in sessionStorage for the next step
    sessionStorage.setItem('selectedDesign', JSON.stringify(design));
    sessionStorage.setItem('customizations', JSON.stringify(customizations));
    sessionStorage.setItem('pricing', JSON.stringify(pricing));
    setLocation('/customer-details');
    // Scroll to top of the destination page
    window.scrollTo(0, 0);
  };

  if (!design || !pricing) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">{t('customization.loading')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-granite-50 py-8 md:py-16">
      <div className="container mx-auto px-2 md:px-4">
        <div className="text-center mb-12">
          <h3 className="text-3xl font-bold text-foreground font-serif mb-4" data-testid="text-customization-title">{t('customization.title')}</h3>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            {t('customization.subtitle')}
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          <div className="grid md:grid-cols-2 gap-8">
            {/* Selected Design Preview */}
            <Card className="bg-card shadow-lg">
              <CardContent className="p-6">
                <h4 className="text-xl font-semibold text-foreground mb-4" data-testid="text-selected-design">
                  {t('customization.selectedDesign')}
                </h4>
                
                {/* Design Name and Price - Moved Up */}
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h5 className="font-semibold text-foreground" data-testid="text-design-name">
                      {design.name}
                    </h5>
                    <p className="text-sm text-muted-foreground" data-testid="text-design-code">
                      {design.id}
                    </p>
                  </div>
                  <span className="text-lg font-bold text-primary" data-testid="text-base-price">
                    {formatPrice(design.basePrice)}
                  </span>
                </div>

                {/* Front View Image */}
                <div className="mb-6">
                  <img 
                    src={frontImages[design.frontImageUrl as DesignId]}
                    alt={`${design.name} front view`}
                    className="w-full h-auto object-contain bg-muted rounded-lg mb-3 cursor-pointer hover:opacity-90 transition-opacity"
                    onClick={() => openModal(frontImages[design.frontImageUrl as DesignId], `${design.name} front view`)}
                    data-testid="img-selected-design-front"
                  />
                  <div className="text-center">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => openModal(frontImages[design.frontImageUrl as DesignId], `${design.name} front view`)}
                      className="text-primary border-primary hover:bg-primary hover:text-white"
                      data-testid="button-click-to-enhance-front"
                    >
                      {t('customization.buttons.enhanceFront')}
                    </Button>
                  </div>
                </div>

                {/* 3D View Image */}
                <div className="mb-4">
                  <img 
                    src={threeDImages[design.threeDImageUrl as DesignId]}
                    alt={`${design.name} 3D view`}
                    className="w-full h-auto object-contain bg-muted rounded-lg mb-3 cursor-pointer hover:opacity-90 transition-opacity"
                    onClick={() => openModal(threeDImages[design.threeDImageUrl as DesignId], `${design.name} 3D view`)}
                    data-testid="img-selected-design-3d"
                  />
                  <div className="text-center">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => openModal(threeDImages[design.threeDImageUrl as DesignId], `${design.name} 3D view`)}
                      className="text-primary border-primary hover:bg-primary hover:text-white"
                      data-testid="button-click-to-enhance-3d"
                    >
                      {t('customization.buttons.enhance3D')}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Customization Form */}
            <Card className="bg-card shadow-lg">
              <CardContent className="p-6">
                <h4 className="text-xl font-semibold text-foreground mb-6" data-testid="text-options-title">
                  {t('customization.customizationOptions')}
                </h4>
                
                {/* Special Notice for EL010 and EL011 */}
                {(design.id === 'EL010' || design.id === 'EL011') && (
                  <div className="mb-6 p-4 bg-amber-50 border-2 border-amber-400 rounded-lg">
                    <div className="flex items-start space-x-3">
                      <span className="text-2xl">⭐</span>
                      <div>
                        <p className="font-semibold text-amber-900 mb-1">
                          Special Design Feature
                        </p>
                        <p className="text-sm text-amber-800">
                          This design features <strong>engraving directly on the granite tombstone surface</strong> (in gold or silver). The design and text are permanently etched into the stone itself, creating a stunning and durable memorial.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
                
                <div className="space-y-6">
                  {/* Engraved Name Option */}
                  <div>
                    <div className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-accent transition-colors">
                      <div className="flex items-center space-x-3">
                        <Checkbox 
                          id="engraved-name"
                          checked={customizations.engravedName}
                          onCheckedChange={(checked) => 
                            handleCustomizationChange('engravedName', checked as boolean)
                          }
                          data-testid="checkbox-engraved-name"
                        />
                        <img 
                          src={EngravedNameImage}
                          alt={t('customization.options.engravedName.altText')}
                          className="w-16 h-16 object-contain rounded border shadow-sm bg-white"
                        />
                        <label htmlFor="engraved-name" className="flex-1 cursor-pointer">
                          <div className="font-medium text-foreground">{t('customization.options.engravedName.title')}</div>
                          <div className="text-sm text-muted-foreground">{t('customization.options.engravedName.description')}</div>
                        </label>
                      </div>
                      <span className="font-semibold text-primary" data-testid="text-engraved-name-price">
                        +R1,250
                      </span>
                    </div>
                    
                    {/* Engraving Color Selector - Shown only when engravedName is checked */}
                    {customizations.engravedName && (
                      <div className="mt-3 ml-4 p-3 bg-muted/50 rounded-lg border border-border">
                        <Label htmlFor="engraving-color" className="text-sm font-medium mb-2 block">
                          {t('customization.options.engravedName.colorLabel')}
                        </Label>
                        <Select
                          value={customizations.engravingColor}
                          onValueChange={handleEngravingColorChange}
                        >
                          <SelectTrigger className="w-full" id="engraving-color" data-testid="select-engraving-color">
                            <SelectValue placeholder={t('customization.options.engravedName.colorPlaceholder')} />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="white" data-testid="option-color-white">
                              {t('customization.options.engravedName.colorOptions.white')}
                            </SelectItem>
                            <SelectItem value="gold" data-testid="option-color-gold">
                              {t('customization.options.engravedName.colorOptions.gold')}
                            </SelectItem>
                            <SelectItem value="silver" data-testid="option-color-silver">
                              {t('customization.options.engravedName.colorOptions.silver')}
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    )}
                  </div>

                  {/* Engraved Pillars Option */}
                  <div className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-accent transition-colors">
                    <div className="flex items-center space-x-3">
                      <Checkbox 
                        id="engraved-pillars"
                        checked={customizations.engravedPillars}
                        onCheckedChange={(checked) => 
                          handleCustomizationChange('engravedPillars', checked as boolean)
                        }
                        data-testid="checkbox-engraved-pillars"
                      />
                      <img 
                        src={EngravedPillarsImage}
                        alt={t('customization.options.engravedPillars.altText')}
                        className="w-16 h-16 object-contain rounded border shadow-sm bg-white"
                      />
                      <label htmlFor="engraved-pillars" className="flex-1 cursor-pointer">
                        <div className="font-medium text-foreground">{t('customization.options.engravedPillars.title')}</div>
                        <div className="text-sm text-muted-foreground">{t('customization.options.engravedPillars.description')}</div>
                      </label>
                    </div>
                    <span className="font-semibold text-primary" data-testid="text-engraved-pillars-price">
                      +R1,350
                    </span>
                  </div>

                  {/* Polish back and sides Option */}
                  <div className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-accent transition-colors">
                    <div className="flex items-center space-x-3">
                      <Checkbox 
                        id="polished-back"
                        checked={customizations.polishedBack}
                        onCheckedChange={(checked) => 
                          handleCustomizationChange('polishedBack', checked as boolean)
                        }
                        data-testid="checkbox-polished-back"
                      />
                      <img 
                        src={PolishedBackImage}
                        alt={t('customization.options.polishedBack.altText')}
                        className="w-16 h-16 object-contain rounded border shadow-sm bg-white"
                      />
                      <label htmlFor="polished-back" className="flex-1 cursor-pointer">
                        <div className="font-medium text-foreground">{t('customization.options.polishedBack.title')}</div>
                        <div className="text-sm text-muted-foreground">{t('customization.options.polishedBack.description')}</div>
                      </label>
                    </div>
                    <span className="font-semibold text-primary" data-testid="text-polished-back-price">
                      +R1,750
                    </span>
                  </div>

                  {/* Delivery/Installation Options */}
                  <div className="p-4 border border-border rounded-lg">
                    <Label className="text-sm font-medium text-foreground mb-4 block">
                      {t('customization.delivery.title')}
                    </Label>
                    <RadioGroup 
                      value={customizations.deliveryMethod}
                      onValueChange={handleDeliveryMethodChange}
                      className="space-y-3"
                    >
                      <div className="flex items-center justify-between p-3 border border-border rounded-lg">
                        <div className="flex items-center space-x-3">
                          <RadioGroupItem value="factory-pickup" id="factory-pickup-option" />
                          <label htmlFor="factory-pickup-option" className="flex-1 cursor-pointer">
                            <div className="font-medium text-foreground">{t('customization.delivery.factoryPickup.title')}</div>
                            <div className="text-sm text-muted-foreground">{t('customization.delivery.factoryPickup.description')}</div>
                          </label>
                        </div>
                        <span className="font-semibold text-primary">
                          {t('customization.delivery.factoryPickup.cost')}
                        </span>
                      </div>
                      <div className="flex items-center justify-between p-3 border border-border rounded-lg">
                        <div className="flex items-center space-x-3">
                          <RadioGroupItem value="delivery" id="delivery-option" />
                          <label htmlFor="delivery-option" className="flex-1 cursor-pointer">
                            <div className="font-medium text-foreground">{t('customization.delivery.delivery.title')}</div>
                            <div className="text-sm text-muted-foreground">{t('customization.delivery.delivery.description')}</div>
                          </label>
                        </div>
                        <span className="font-semibold text-primary">
                          +R750
                        </span>
                      </div>
                      <div className="flex items-center justify-between p-3 border border-border rounded-lg">
                        <div className="flex items-center space-x-3">
                          <RadioGroupItem value="installation" id="installation-option" />
                          <label htmlFor="installation-option" className="flex-1 cursor-pointer">
                            <div className="font-medium text-foreground">{t('customization.delivery.installation.title')}</div>
                            <div className="text-sm text-muted-foreground">{t('customization.delivery.installation.description')}</div>
                          </label>
                        </div>
                        <span className="font-semibold text-primary">
                          +R1,950
                        </span>
                      </div>
                    </RadioGroup>
                  </div>

                  {/* Coupon Code Section */}
                  <div className="p-4 border border-border rounded-lg bg-accent/50">
                    <Label htmlFor="coupon-code" className="text-sm font-medium text-foreground mb-2 block">
                      {t('customization.coupon.title')}
                    </Label>
                    <div className="flex gap-2">
                      <Input
                        id="coupon-code"
                        type="text"
                        placeholder={t('customization.coupon.placeholder')}
                        value={customizations.couponCode || ''}
                        onChange={(e) => handleCouponChange(e.target.value)}
                        className="flex-1"
                        data-testid="input-coupon-code"
                      />
                    </div>
                    {customizations.couponCode?.toLowerCase() === 'avbobelite' && (
                      <p className="text-sm text-green-600 mt-2 font-medium" data-testid="text-coupon-success">
                        {t('customization.coupon.success')}
                      </p>
                    )}
                    {customizations.couponCode && customizations.couponCode.toLowerCase() !== 'avbobelite' && customizations.couponCode.length > 0 && (
                      <p className="text-sm text-red-600 mt-2" data-testid="text-coupon-error">
                        {t('customization.coupon.invalid')}
                      </p>
                    )}
                  </div>

                  {/* Price Summary */}
                  <div className="bg-muted rounded-lg p-4 price-animation">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-foreground">{t('customization.pricing.baseDesign')}</span>
                      <span className="text-foreground" data-testid="text-summary-base-price">
                        {formatPrice(pricing.basePrice)}
                      </span>
                    </div>
                    {customizations.engravedName && (
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-muted-foreground">{t('customization.pricing.engravedName')}</span>
                        <span className="text-muted-foreground" data-testid="text-summary-engraved-name">
                          {formatPrice(pricing.engravedNamePrice)}
                        </span>
                      </div>
                    )}
                    {customizations.engravedPillars && (
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-muted-foreground">{t('customization.pricing.engravedPillars')}</span>
                        <span className="text-muted-foreground" data-testid="text-summary-engraved-pillars">
                          {formatPrice(pricing.engravedPillarsPrice)}
                        </span>
                      </div>
                    )}
                    {customizations.polishedBack && (
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-muted-foreground">{t('customization.pricing.polishedBack')}</span>
                        <span className="text-muted-foreground" data-testid="text-summary-polished-back">
                          {formatPrice(pricing.polishedBackPrice)}
                        </span>
                      </div>
                    )}
                    {(customizations.deliveryMethod === 'delivery' || customizations.deliveryMethod === 'installation') && (
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-muted-foreground">
                          {customizations.deliveryMethod === 'delivery' ? t('customization.pricing.delivery') : t('customization.pricing.installation')}
                        </span>
                        <span className="text-muted-foreground" data-testid="text-summary-delivery">
                          {formatPrice(pricing.deliveryPrice)}
                        </span>
                      </div>
                    )}
                    {pricing.couponDiscount > 0 && (
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-green-600">Coupon Discount</span>
                        <span className="text-green-600 font-medium" data-testid="text-summary-coupon-discount">
                          -{formatPrice(pricing.couponDiscount)}
                        </span>
                      </div>
                    )}
                    <hr className="border-border my-2" />
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-foreground">{t('customization.pricing.total')}</span>
                      <span className="font-bold text-xl text-primary" data-testid="text-total-price">
                        {formatPrice(pricing.totalPrice)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-4">
                    <Button 
                      variant="outline"
                      className="flex-1"
                      onClick={() => setLocation('/')}
                      data-testid="button-back-to-designs"
                    >
                      {t('customization.buttons.backToDesigns')}
                    </Button>
                    <Button 
                      className="flex-1 bg-primary hover:bg-green-700 text-primary-foreground"
                      onClick={proceedToCustomerDetails}
                      data-testid="button-proceed-to-details"
                    >
                      {t('customization.buttons.proceedToDetails')}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      <ImageModal
        src={imageSrc}
        alt={imageAlt}
        isOpen={isOpen}
        onClose={closeModal}
      />
    </div>
  );
}
