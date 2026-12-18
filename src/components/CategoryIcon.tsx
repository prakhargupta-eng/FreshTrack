import React from 'react';
import { View, StyleSheet } from 'react-native';
import {
  Milk,
  Leaf,
  Croissant,
  Beef,
  CupSoda,
  Package,
  Sparkles,
  ShoppingBag,
} from 'lucide-react-native';
import { ProductCategory } from '../types/bill';
import { COLORS } from '../theme/theme';

interface CategoryIconProps {
  category: ProductCategory;
  size?: number;
}

export const CategoryIcon: React.FC<CategoryIconProps> = ({ category, size = 18 }) => {
  const color = COLORS.category[category] || COLORS.category.Other;

  const renderIcon = () => {
    switch (category) {
      case 'Dairy':
        return <Milk size={size} color={color} />;
      case 'Produce':
        return <Leaf size={size} color={color} />;
      case 'Bakery':
        return <Croissant size={size} color={color} />;
      case 'Meat & Seafood':
        return <Beef size={size} color={color} />;
      case 'Beverages':
        return <CupSoda size={size} color={color} />;
      case 'Pantry & Grocery':
        return <Package size={size} color={color} />;
      case 'Personal Care':
        return <Sparkles size={size} color={color} />;
      default:
        return <ShoppingBag size={size} color={color} />;
    }
  };

  return (
    <View style={[styles.box, { backgroundColor: color + '18' }]}>
      {renderIcon()}
    </View>
  );
};

const styles = StyleSheet.create({
  box: {
    width: 38,
    height: 38,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
