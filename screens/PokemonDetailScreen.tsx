/**
 * Pokemon Detail Screen
 * Converted from pokedex/app/pokemon/[slug].tsx
 * Streamlined version with core features
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Dimensions,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'expo-image';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useTheme } from '../contexts/ThemeContext';

const { width } = Dimensions.get('window');

interface PokemonDetail {
  id: number;
  name: string;
  height: number;
  weight: number;
  base_experience: number;
  sprites: {
    front_default: string;
    front_shiny: string;
    other: {
      'official-artwork': {
        front_default: string;
        front_shiny?: string;
      };
    };
  };
  types: Array<{
    slot: number;
    type: { name: string };
  }>;
  stats: Array<{
    base_stat: number;
    stat: { name: string };
  }>;
  abilities: Array<{
    ability: { name: string };
    is_hidden: boolean;
  }>;
  moves: Array<{
    move: { name: string };
  }>;
}

export default function PokemonDetailScreen({ route, navigation }: any) {
  const [loading, setLoading] = useState(true);
  const [imageType, setImageType] = useState<'default' | 'shiny'>('default');
  const { slug } = route.params;
  const [pokemon, setPokemon] = useState<PokemonDetail | null>(null);
  const { colors, pokemonTypeColors } = useTheme();

  useEffect(() => {
    async function getPokemon() {
      try {
        const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${slug}`);
        const data = await res.json();
        setPokemon(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    getPokemon();
  }, [slug]);

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!pokemon) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <Text style={[styles.errorText, { color: colors.textSecondary }]}>Pokemon not found</Text>
      </View>
    );
  }

  const primaryColor =
    pokemonTypeColors[pokemon.types[0].type.name as keyof typeof pokemonTypeColors];
  const secondaryColor = pokemon.types[1]
    ? pokemonTypeColors[pokemon.types[1].type.name as keyof typeof pokemonTypeColors]
    : primaryColor;

  const getStatName = (name: string) => {
    const statNames: { [key: string]: string } = {
      hp: 'HP',
      attack: 'ATK',
      defense: 'DEF',
      'special-attack': 'SP.ATK',
      'special-defense': 'SP.DEF',
      speed: 'SPD',
    };
    return statNames[name] || name;
  };

  const maxStatValue = 255;
  const imageUrl =
    imageType === 'default'
      ? pokemon.sprites.other['official-artwork'].front_default
      : pokemon.sprites.other['official-artwork'].front_shiny ||
        pokemon.sprites.other['official-artwork'].front_default;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header with Gradient */}
        <LinearGradient
          colors={[primaryColor, secondaryColor]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <MaterialIcons name="arrow-back" size={28} color="white" />
          </TouchableOpacity>

          <TouchableOpacity onPress={() => setImageType(imageType === 'default' ? 'shiny' : 'default')} style={styles.shinyButton}>
            <MaterialIcons
              name="auto-awesome"
              size={24}
              color={imageType === 'shiny' ? '#FFD700' : 'white'}
            />
          </TouchableOpacity>

          <Text style={styles.pokemonId}>#{String(pokemon.id).padStart(3, '0')}</Text>
          <Image source={{ uri: imageUrl }} style={styles.pokemonMainImage} />
          <Text style={styles.pokemonName}>
            {pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1)}
          </Text>

          <View style={styles.typesContainer}>
            {pokemon.types.map((type) => (
              <View
                key={type.slot}
                style={[
                  styles.typeBadge,
                  {
                    backgroundColor:
                      pokemonTypeColors[type.type.name as keyof typeof pokemonTypeColors],
                  },
                ]}
              >
                <Text style={styles.typeText}>{type.type.name.toUpperCase()}</Text>
              </View>
            ))}
          </View>
        </LinearGradient>

        {/* Content Container */}
        <View style={styles.contentContainer}>
          {/* About Section */}
          <View style={[styles.section, { backgroundColor: colors.surface }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>About</Text>
            <View style={styles.aboutGrid}>
              <View style={[styles.aboutItem, { backgroundColor: colors.surfaceVariant }]}>
                <MaterialIcons name="straighten" size={24} color={colors.primary} />
                <Text style={[styles.aboutLabel, { color: colors.textSecondary }]}>Height</Text>
                <Text style={[styles.aboutValue, { color: colors.text }]}>{pokemon.height / 10} m</Text>
              </View>
              <View style={[styles.aboutItem, { backgroundColor: colors.surfaceVariant }]}>
                <MaterialIcons name="fitness-center" size={24} color={colors.primary} />
                <Text style={[styles.aboutLabel, { color: colors.textSecondary }]}>Weight</Text>
                <Text style={[styles.aboutValue, { color: colors.text }]}>{pokemon.weight / 10} kg</Text>
              </View>
              <View style={[styles.aboutItem, { backgroundColor: colors.surfaceVariant }]}>
                <MaterialIcons name="stars" size={24} color={colors.primary} />
                <Text style={[styles.aboutLabel, { color: colors.textSecondary }]}>Experience</Text>
                <Text style={[styles.aboutValue, { color: colors.text }]}>{pokemon.base_experience}</Text>
              </View>
            </View>
          </View>

          {/* Stats Section */}
          <View style={[styles.section, { backgroundColor: colors.surface }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Base Stats</Text>
            {pokemon.stats.map((stat) => (
              <View key={stat.stat.name} style={styles.statRow}>
                <Text style={[styles.statName, { color: colors.textSecondary }]}>
                  {getStatName(stat.stat.name)}
                </Text>
                <Text style={[styles.statValue, { color: colors.text }]}>{stat.base_stat}</Text>
                <View style={[styles.statBarContainer, { backgroundColor: colors.surfaceVariant }]}>
                  <View
                    style={[
                      styles.statBar,
                      {
                        width: `${(stat.base_stat / maxStatValue) * 100}%`,
                        backgroundColor: primaryColor,
                      },
                    ]}
                  />
                </View>
              </View>
            ))}
            <View style={[styles.totalStatRow, { borderTopColor: colors.border }]}>
              <Text style={[styles.totalStatLabel, { color: colors.text }]}>Total</Text>
              <Text style={[styles.totalStatValue, { color: colors.primary }]}>
                {pokemon.stats.reduce((acc, stat) => acc + stat.base_stat, 0)}
              </Text>
            </View>
          </View>

          {/* Abilities Section */}
          <View style={[styles.section, { backgroundColor: colors.surface }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Abilities</Text>
            <View style={styles.abilitiesContainer}>
              {pokemon.abilities.map((ability, index) => (
                <View
                  key={index}
                  style={[
                    styles.abilityCard,
                    { backgroundColor: colors.surfaceVariant },
                    ability.is_hidden && styles.hiddenAbility,
                  ]}
                >
                  <MaterialIcons
                    name={ability.is_hidden ? 'auto-awesome' : 'stars'}
                    size={24}
                    color={ability.is_hidden ? '#f59e0b' : colors.primary}
                  />
                  <Text style={[styles.abilityName, { color: colors.text }]}>
                    {ability.ability.name
                      .split('-')
                      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                      .join(' ')}
                  </Text>
                  {ability.is_hidden && (
                    <View style={styles.hiddenBadge}>
                      <Text style={styles.hiddenTag}>Hidden</Text>
                    </View>
                  )}
                </View>
              ))}
            </View>
          </View>

          {/* Moves Section */}
          <View style={[styles.section, { backgroundColor: colors.surface }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Moves ({pokemon.moves.length})
            </Text>
            <View style={styles.movesContainer}>
              {pokemon.moves.slice(0, 20).map((move, index) => (
                <View
                  key={index}
                  style={[styles.moveCard, { backgroundColor: colors.surfaceVariant }]}
                >
                  <Text style={[styles.moveName, { color: colors.text }]}>
                    {move.move.name
                      .split('-')
                      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                      .join(' ')}
                  </Text>
                </View>
              ))}
            </View>
            {pokemon.moves.length > 20 && (
              <Text style={[styles.moveHint, { color: colors.textSecondary }]}>
                Showing 20 of {pokemon.moves.length} moves
              </Text>
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 18,
    fontWeight: '600',
  },
  header: {
    paddingTop: 60,
    paddingBottom: 30,
    alignItems: 'center',
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  backButton: {
    position: 'absolute',
    top: 60,
    left: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 20,
    padding: 8,
    zIndex: 10,
  },
  shinyButton: {
    position: 'absolute',
    top: 60,
    right: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 20,
    padding: 8,
    zIndex: 10,
  },
  pokemonId: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 10,
  },
  pokemonMainImage: {
    width: width * 0.6,
    height: width * 0.6,
    marginVertical: 20,
  },
  pokemonName: {
    fontSize: 36,
    fontWeight: 'bold',
    color: 'white',
    textTransform: 'capitalize',
    marginBottom: 15,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  typesContainer: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  typeBadge: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  typeText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  contentContainer: {
    padding: 20,
  },
  section: {
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  aboutGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: 15,
  },
  aboutItem: {
    flex: 1,
    alignItems: 'center',
    borderRadius: 15,
    padding: 15,
  },
  aboutLabel: {
    fontSize: 12,
    marginTop: 8,
    fontWeight: '600',
  },
  aboutValue: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 4,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  statName: {
    fontSize: 14,
    fontWeight: '600',
    width: 80,
    textTransform: 'uppercase',
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    width: 40,
    textAlign: 'right',
  },
  statBarContainer: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    marginLeft: 12,
    overflow: 'hidden',
  },
  statBar: {
    height: '100%',
    borderRadius: 4,
  },
  totalStatRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 15,
    borderTopWidth: 2,
  },
  totalStatLabel: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  totalStatValue: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  abilitiesContainer: {
    gap: 12,
  },
  abilityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    gap: 12,
  },
  hiddenAbility: {
    borderWidth: 2,
    borderColor: '#fbbf24',
  },
  abilityName: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
  },
  hiddenBadge: {
    backgroundColor: 'rgba(245, 158, 11, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#f59e0b',
  },
  hiddenTag: {
    fontSize: 10,
    fontWeight: '800',
    color: '#f59e0b',
    textTransform: 'uppercase',
  },
  movesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  moveCard: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  moveName: {
    fontSize: 14,
    fontWeight: '600',
  },
  moveHint: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 12,
    fontStyle: 'italic',
  },
});
