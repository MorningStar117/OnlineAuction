import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { signIn, signUp } from '../../lib/supabase';

export default function AuthScreen() {
  const params = useLocalSearchParams<{ reason?: string }>();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Missing details', 'Enter your email and password.');
      return;
    }
    if (mode === 'signup' && !name.trim()) {
      Alert.alert('Missing name', 'Enter the name shown on your profile.');
      return;
    }

    setSubmitting(true);
    try {
      const result = mode === 'login'
        ? await signIn(email.trim(), password)
        : await signUp(email.trim(), password, name.trim());

      if (result.error) throw result.error;

      if (mode === 'signup') {
        Alert.alert(
          'Check your email',
          'Your account has been created. Confirm your email if Supabase requires verification.'
        );
      }
      router.replace('/(tabs)/profile');
    } catch (error: any) {
      Alert.alert(mode === 'login' ? 'Login failed' : 'Sign-up failed', error.message || 'Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color="#0F172A" />
          </TouchableOpacity>

          <View style={styles.logoBox}><Ionicons name="camera" size={30} color="#FFFFFF" /></View>
          <Text style={styles.title}>Welcome to Shoot & Sell</Text>
          <Text style={styles.subtitle}>
            {params.reason ? String(params.reason) : 'Sign in to manage your account and transactions.'}
          </Text>

          <View style={styles.modeSwitch}>
            <TouchableOpacity
              style={[styles.modeButton, mode === 'login' && styles.modeButtonActive]}
              onPress={() => setMode('login')}
            >
              <Text style={[styles.modeText, mode === 'login' && styles.modeTextActive]}>Log in</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modeButton, mode === 'signup' && styles.modeButtonActive]}
              onPress={() => setMode('signup')}
            >
              <Text style={[styles.modeText, mode === 'signup' && styles.modeTextActive]}>Sign up</Text>
            </TouchableOpacity>
          </View>

          {mode === 'signup' && (
            <View style={styles.field}>
              <Text style={styles.label}>Name</Text>
              <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Your name" />
            </View>
          )}

          <View style={styles.field}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Password</Text>
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              placeholder="At least 6 characters"
              secureTextEntry
              autoComplete="password"
            />
          </View>

          <TouchableOpacity style={styles.submitButton} onPress={handleSubmit} disabled={submitting}>
            {submitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.submitText}>{mode === 'login' ? 'Log in' : 'Create account'}</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity style={styles.guestButton} onPress={() => router.back()}>
            <Text style={styles.guestText}>Continue browsing as guest</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F8FAFC' },
  container: { padding: 24, paddingTop: 18 },
  backButton: { width: 40, height: 40, justifyContent: 'center' },
  logoBox: { width: 58, height: 58, borderRadius: 18, backgroundColor: '#2563EB', alignItems: 'center', justifyContent: 'center', alignSelf: 'center', marginTop: 12 },
  title: { fontSize: 25, fontWeight: '800', color: '#0F172A', textAlign: 'center', marginTop: 16 },
  subtitle: { fontSize: 14, lineHeight: 20, color: '#64748B', textAlign: 'center', marginTop: 8, marginBottom: 24 },
  modeSwitch: { flexDirection: 'row', backgroundColor: '#E2E8F0', borderRadius: 12, padding: 4, marginBottom: 18 },
  modeButton: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 9 },
  modeButtonActive: { backgroundColor: '#FFFFFF' },
  modeText: { color: '#64748B', fontWeight: '700' },
  modeTextActive: { color: '#2563EB' },
  field: { marginBottom: 14 },
  label: { fontSize: 13, fontWeight: '700', color: '#334155', marginBottom: 7 },
  input: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 13, color: '#0F172A' },
  submitButton: { backgroundColor: '#2563EB', borderRadius: 12, alignItems: 'center', paddingVertical: 14, marginTop: 6 },
  submitText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  guestButton: { alignItems: 'center', paddingVertical: 16 },
  guestText: { color: '#64748B', fontWeight: '700' },
});
