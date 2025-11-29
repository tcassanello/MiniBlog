// src/screens/HomeScreen.js
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  Button,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { fetchPosts, addPost } from '../features/posts/postsSlice';

const HomeScreen = () => {
  const dispatch = useDispatch();
  const { items, status, error } = useSelector((state) => state.posts);

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');

  const [errors, setErrors] = useState({
    title: '',
    body: '',
    submit: '',
  });

  const [success, setSuccess] = useState('');

  useEffect(() => {
    dispatch(fetchPosts());
  }, []);

  const validate = () => {
    const newErrors = { title: '', body: '', submit: '' };
    let valid = true;

    if (!title.trim()) {
      newErrors.title = 'El título es obligatorio.';
      valid = false;
    }
    if (!body.trim()) {
      newErrors.body = 'El contenido es obligatorio.';
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  };

  const handleAddPost = () => {
    if (!validate()) return;

    const newPost = { title, body, userId: 1 };

    dispatch(addPost(newPost))
      .unwrap()
      .then(() => {
        setSuccess('¡Publicación creada correctamente!');
        setTitle('');
        setBody('');
        setErrors({ title: '', body: '', submit: '' });

        setTimeout(() => setSuccess(''), 3000);
      })
      .catch(() => {
        setErrors({
          ...errors,
          submit: 'Error al publicar. Intente nuevamente.',
        });
      });
  };

  const isLoading = status === 'loading';

  return (
    <View style={styles.container}>
      <Text style={styles.header}>MiniBlog de Clases</Text>

      {isLoading && items.length === 0 && <ActivityIndicator />}
      {error && <Text style={styles.error}>{error}</Text>}

      <FlatList
        data={items}
        keyExtractor={(item, index) =>
          item.id ? item.id.toString() : `local-${index}`
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.title}>{item.title}</Text>
            <Text>{item.body}</Text>
          </View>
        )}
        ListEmptyComponent={
          !isLoading && (
            <Text style={styles.empty}>No hay publicaciones todavía.</Text>
          )
        }
      />

      <View style={styles.form}>
        <Text style={styles.formTitle}>Nueva publicación</Text>

        {success ? <Text style={styles.success}>{success}</Text> : null}

        {errors.submit ? <Text style={styles.error}>{errors.submit}</Text> : null}

        <TextInput
          style={[
            styles.input,
            errors.title && styles.inputError,
          ]}
          placeholder="Título"
          value={title}
          onChangeText={(text) => {
            setTitle(text);
            if (errors.title) setErrors({ ...errors, title: '' });
          }}
        />
        {errors.title ? (
          <Text style={styles.error}>{errors.title}</Text>
        ) : null}

        <TextInput
          style={[
            styles.input,
            styles.multiline,
            errors.body && styles.inputError,
          ]}
          placeholder="Contenido"
          value={body}
          onChangeText={(text) => {
            setBody(text);
            if (errors.body) setErrors({ ...errors, body: '' });
          }}
          multiline
        />
        {errors.body ? (
          <Text style={styles.error}>{errors.body}</Text>
        ) : null}

        <Button
          title={isLoading ? 'Enviando...' : 'Publicar'}
          onPress={handleAddPost}
          disabled={isLoading}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, paddingTop: 40 },
  header: { fontSize: 24, fontWeight: 'bold', marginBottom: 12 },

  card: {
    padding: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderRadius: 4,
  },
  title: { fontWeight: 'bold', marginBottom: 4 },
  empty: { textAlign: 'center', marginTop: 16, fontStyle: 'italic' },

  form: { marginTop: 16 },
  formTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 8 },

  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 4,
    padding: 8,
    marginBottom: 8,
  },
  inputError: {
    borderColor: 'red',
  },

  multiline: {
    minHeight: 60,
    textAlignVertical: 'top',
  },

  error: {
    color: 'red',
    marginBottom: 6,
  },

  success: {
    color: 'green',
    fontWeight: 'bold',
    marginBottom: 10,
  },
});

export default HomeScreen;
