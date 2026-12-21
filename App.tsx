import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import {
  addStamp,
  EMPTY_CARD,
  formatVisit,
  isComplete,
  redeemReward,
  remaining,
  removeLastStamp,
  STAMPS_PER_REWARD,
  type CardState,
} from "./src/lib/card";
import { loadCard, saveCard } from "./src/storage";
import { colors, fonts } from "./src/theme";

const SHOP_NAME = "Café des Lilas";

function AppContent() {
  const insets = useSafeAreaInsets();
  const [card, setCard] = useState<CardState | null>(null);
  const [notice, setNotice] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);
  const pop = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    let active = true;
    loadCard().then((saved) => {
      if (active) setCard(saved);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 4000);
    return () => clearTimeout(timer);
  }, [notice]);

  function update(next: CardState) {
    setCard(next);
    void saveCard(next);
  }

  function handleAdd() {
    if (!card) return;
    const next = addStamp(card);
    if (next === card) return;
    update(next);
    setConfirmReset(false);
    setNotice("");
    pop.setValue(0.4);
    Animated.spring(pop, {
      toValue: 1,
      friction: 4,
      tension: 140,
      useNativeDriver: false,
    }).start();
  }

  function handleUndo() {
    if (!card) return;
    update(removeLastStamp(card));
    setNotice("");
  }

  function handleRedeem() {
    if (!card) return;
    const next = redeemReward(card);
    if (next === card) return;
    update(next);
    setNotice("Récompense utilisée : une boisson chaude offerte. À bientôt !");
  }

  function handleReset() {
    update(EMPTY_CARD);
    setConfirmReset(false);
    setNotice("La carte a été remise à zéro.");
  }

  if (!card) {
    return (
      <View style={[styles.root, styles.loading]}>
        <StatusBar style="dark" />
        <Text style={styles.loadingText}>Chargement de votre carte…</Text>
      </View>
    );
  }

  const complete = isComplete(card);
  const left = remaining(card);
  const lastVisit = card.stamps[card.stamps.length - 1];
  const isEmpty = card.stamps.length === 0 && card.rewards === 0;

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 32 },
      ]}
    >
      <StatusBar style="dark" />
      <View style={styles.column}>
        <View style={styles.header}>
          <View style={styles.brand}>
            <View style={styles.brandMark}>
              <Text style={styles.brandMarkText}>C</Text>
            </View>
            <Text style={styles.brandName}>Carnet</Text>
          </View>

          {!isEmpty &&
            (confirmReset ? (
              <View style={styles.resetConfirm}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setConfirmReset(false)}
                  hitSlop={8}
                  style={styles.linkButton}
                >
                  <Text style={styles.linkText}>Annuler</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={handleReset}
                  hitSlop={8}
                  style={styles.linkButton}
                >
                  <Text style={[styles.linkText, styles.dangerText]}>
                    Confirmer
                  </Text>
                </Pressable>
              </View>
            ) : (
              <Pressable
                accessibilityRole="button"
                onPress={() => setConfirmReset(true)}
                hitSlop={8}
                style={styles.linkButton}
              >
                <Text style={styles.linkText}>Réinitialiser</Text>
              </Pressable>
            ))}
        </View>

        <View style={styles.intro}>
          <Text style={styles.title}>Chaque passage compte.</Text>
          <Text style={styles.subtitle}>
            Un tampon par visite. Dix tampons, une boisson chaude offerte.
          </Text>
        </View>

        <View style={styles.card}>
          <View style={styles.cardTop}>
            <View style={styles.cardShopBlock}>
              <Text style={styles.cardShop}>{SHOP_NAME}</Text>
              <Text style={styles.cardCaption}>Carte de fidélité</Text>
            </View>
            <View style={styles.cardBadge}>
              <Text style={styles.cardBadgeText}>
                {card.stamps.length}/{STAMPS_PER_REWARD}
              </Text>
            </View>
          </View>

          <View style={styles.stamps}>
            {Array.from({ length: STAMPS_PER_REWARD }, (_, index) => {
              const filled = index < card.stamps.length;
              const isLast = filled && index === card.stamps.length - 1;
              const stamp = (
                <View style={[styles.stamp, filled && styles.stampFilled]}>
                  {filled ? (
                    <Text style={styles.stampCheck}>✓</Text>
                  ) : (
                    <Text style={styles.stampNumber}>{index + 1}</Text>
                  )}
                </View>
              );
              return isLast ? (
                <Animated.View
                  key={index}
                  style={{ transform: [{ scale: pop }] }}
                >
                  {stamp}
                </Animated.View>
              ) : (
                <View key={index}>{stamp}</View>
              );
            })}
          </View>

          <View style={styles.cardFooter}>
            <Text style={styles.cardNote}>
              {complete
                ? "Carte complète : votre boisson vous attend."
                : left === 1
                  ? "Encore 1 tampon avant votre boisson offerte."
                  : `Encore ${left} tampons avant votre boisson offerte.`}
            </Text>
          </View>
        </View>

        {notice !== "" && (
          <View
            style={styles.notice}
            accessibilityRole="alert"
            accessibilityLiveRegion="polite"
          >
            <Text style={styles.noticeText}>{notice}</Text>
          </View>
        )}

        {complete ? (
          <Pressable
            accessibilityRole="button"
            onPress={handleRedeem}
            style={({ pressed }) => [
              styles.primary,
              styles.primaryGold,
              pressed && styles.pressed,
            ]}
          >
            <Text style={[styles.primaryText, styles.primaryTextDark]}>
              Utiliser ma récompense
            </Text>
          </Pressable>
        ) : (
          <Pressable
            accessibilityRole="button"
            onPress={handleAdd}
            style={({ pressed }) => [
              styles.primary,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.primaryText}>Ajouter un tampon</Text>
          </Pressable>
        )}

        {card.stamps.length > 0 && (
          <Pressable
            accessibilityRole="button"
            onPress={handleUndo}
            hitSlop={8}
            style={styles.undo}
          >
            <Text style={styles.linkText}>Annuler le dernier tampon</Text>
          </Pressable>
        )}

        <View style={styles.stats}>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Récompenses utilisées</Text>
            <Text style={styles.statValue}>{card.rewards}</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Dernier passage</Text>
            <Text style={styles.statDate}>
              {lastVisit ? formatVisit(lastVisit) : "—"}
            </Text>
          </View>
        </View>

        <Text style={styles.footnote}>
          Votre carte est enregistrée sur cet appareil. Elle reste disponible
          sans connexion.
        </Text>
      </View>
    </ScrollView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppContent />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loading: {
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    color: colors.muted,
    fontSize: 15,
  },
  content: {
    paddingHorizontal: 20,
  },
  column: {
    width: "100%",
    maxWidth: 460,
    alignSelf: "center",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 44,
  },
  brand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  brandMark: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: colors.card,
    alignItems: "center",
    justifyContent: "center",
  },
  brandMarkText: {
    color: colors.cardText,
    fontFamily: fonts.serif,
    fontSize: 17,
    fontWeight: "700",
  },
  brandName: {
    fontFamily: fonts.serif,
    fontSize: 22,
    fontWeight: "700",
    color: colors.ink,
  },
  linkButton: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  linkText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.muted,
  },
  dangerText: {
    color: colors.danger,
  },
  resetConfirm: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  intro: {
    marginTop: 28,
    marginBottom: 22,
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 34,
    lineHeight: 40,
    fontWeight: "700",
    color: colors.ink,
  },
  subtitle: {
    marginTop: 8,
    fontSize: 16,
    lineHeight: 24,
    color: colors.muted,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 24,
    padding: 22,
    shadowColor: colors.card,
    shadowOpacity: 0.25,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
  },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
  },
  cardShopBlock: {
    flex: 1,
  },
  cardShop: {
    fontFamily: fonts.serif,
    fontSize: 22,
    fontWeight: "700",
    color: colors.cardText,
  },
  cardCaption: {
    marginTop: 2,
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    color: colors.cardMuted,
  },
  cardBadge: {
    borderWidth: 1,
    borderColor: colors.cardLine,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  cardBadgeText: {
    color: colors.cardText,
    fontSize: 13,
    fontWeight: "700",
  },
  stamps: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 12,
    marginTop: 24,
    marginBottom: 20,
  },
  stamp: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: colors.cardLine,
    alignItems: "center",
    justifyContent: "center",
  },
  stampFilled: {
    backgroundColor: colors.gold,
    borderStyle: "solid",
    borderColor: colors.gold,
  },
  stampNumber: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.cardMuted,
  },
  stampCheck: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.goldInk,
  },
  cardFooter: {
    borderTopWidth: 1,
    borderTopColor: colors.cardLine,
    paddingTop: 14,
  },
  cardNote: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.cardMuted,
  },
  notice: {
    marginTop: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  noticeText: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.ink,
  },
  primary: {
    marginTop: 20,
    minHeight: 54,
    borderRadius: 14,
    backgroundColor: colors.card,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  primaryGold: {
    backgroundColor: colors.gold,
  },
  pressed: {
    opacity: 0.85,
  },
  primaryText: {
    fontSize: 17,
    fontWeight: "700",
    color: colors.cardText,
  },
  primaryTextDark: {
    color: colors.goldInk,
  },
  undo: {
    alignSelf: "center",
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 8,
    marginTop: 6,
  },
  stats: {
    flexDirection: "row",
    gap: 12,
    marginTop: 18,
  },
  stat: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 16,
    padding: 16,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.4,
    color: colors.muted,
  },
  statValue: {
    marginTop: 6,
    fontFamily: fonts.serif,
    fontSize: 30,
    fontWeight: "700",
    color: colors.ink,
  },
  statDate: {
    marginTop: 8,
    fontFamily: fonts.serif,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: "700",
    color: colors.ink,
  },
  footnote: {
    marginTop: 22,
    fontSize: 13,
    lineHeight: 19,
    color: colors.muted,
    textAlign: "center",
  },
});
