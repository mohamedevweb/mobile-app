import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  useColorScheme,
} from 'react-native';
import ReanimatedSwipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import Animated, { LinearTransition } from 'react-native-reanimated';

type Todo = { id: string; text: string; done: boolean };

const STORAGE_KEY = 'todos.v1';

export default function TodoScreen() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const c = isDark ? darkColors : lightColors;

  const [todos, setTodos] = useState<Todo[]>([]);
  const [input, setInput] = useState('');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (raw) {
        try {
          setTodos(JSON.parse(raw));
        } catch {}
      }
      setLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (loaded) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }, [todos, loaded]);

  const add = () => {
    const text = input.trim();
    if (!text) return;
    setTodos((t) => [{ id: Date.now().toString(36), text, done: false }, ...t]);
    setInput('');
  };

  const toggle = (id: string) =>
    setTodos((t) => t.map((x) => (x.id === id ? { ...x, done: !x.done } : x)));

  const remove = (id: string) => setTodos((t) => t.filter((x) => x.id !== id));

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: c.bg }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <FlatList
        data={todos}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          loaded ? (
            <Text style={[styles.empty, { color: c.muted }]}>Aucune tâche. Ajoutes-en une !</Text>
          ) : null
        }
        renderItem={({ item }) => (
          <TodoRow item={item} onToggle={toggle} onDelete={remove} colors={c} />
        )}
        ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
      />
      <View style={[styles.inputBar, { borderTopColor: c.border, backgroundColor: c.bg }]}>
        <TextInput
          value={input}
          onChangeText={setInput}
          onSubmitEditing={add}
          placeholder="Nouvelle tâche"
          placeholderTextColor={c.muted}
          returnKeyType="done"
          style={[styles.input, { color: c.text, backgroundColor: c.card, borderColor: c.border }]}
        />
        <Pressable
          onPress={add}
          style={({ pressed }) => [
            styles.addBtn,
            { backgroundColor: c.accent, opacity: pressed ? 0.7 : 1 },
          ]}
        >
          <Ionicons name="add" size={24} color="#fff" />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

function TodoRow({
  item,
  onToggle,
  onDelete,
  colors: c,
}: {
  item: Todo;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  colors: typeof lightColors;
}) {
  const swipeRef = useRef<any>(null);
  return (
    <Animated.View layout={LinearTransition.springify().damping(18)}>
      <ReanimatedSwipeable
        ref={swipeRef}
        friction={2}
        rightThreshold={40}
        renderRightActions={() => (
          <Pressable
            onPress={() => {
              swipeRef.current?.close();
              onDelete(item.id);
            }}
            style={styles.deleteAction}
          >
            <Ionicons name="trash" size={22} color="#fff" />
          </Pressable>
        )}
      >
        <Pressable
          onPress={() => onToggle(item.id)}
          style={[styles.row, { backgroundColor: c.card, borderColor: c.border }]}
        >
          <View
            style={[
              styles.checkbox,
              { borderColor: item.done ? c.accent : c.border, backgroundColor: item.done ? c.accent : 'transparent' },
            ]}
          >
            {item.done ? <Ionicons name="checkmark" size={16} color="#fff" /> : null}
          </View>
          <Text
            style={[
              styles.rowText,
              { color: c.text },
              item.done && { textDecorationLine: 'line-through', color: c.muted },
            ]}
            numberOfLines={3}
          >
            {item.text}
          </Text>
        </Pressable>
      </ReanimatedSwipeable>
    </Animated.View>
  );
}

const lightColors = {
  bg: '#F7F7F8',
  card: '#FFFFFF',
  text: '#111',
  muted: '#999',
  border: '#E5E5EA',
  accent: '#0A84FF',
};
const darkColors = {
  bg: '#000',
  card: '#1C1C1E',
  text: '#fff',
  muted: '#8E8E93',
  border: '#2C2C2E',
  accent: '#0A84FF',
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { padding: 16, paddingBottom: 24, flexGrow: 1 },
  empty: { textAlign: 'center', marginTop: 64, fontSize: 16 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 12,
  },
  rowText: { flex: 1, fontSize: 16 },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteAction: {
    backgroundColor: '#FF3B30',
    justifyContent: 'center',
    alignItems: 'center',
    width: 72,
    marginLeft: 8,
    borderRadius: 12,
  },
  inputBar: {
    flexDirection: 'row',
    padding: 12,
    gap: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  input: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
  },
  addBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
