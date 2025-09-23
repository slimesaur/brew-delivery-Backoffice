# Documentação de Visualização de Erros de Integração Bling no Frontend

## Visão Geral

A integração com o Bling armazena informações de erro e status em dois locais principais:
1. **OrderEvents**: Eventos registrados durante o processamento
2. **Metadata do Pedido**: Informações persistentes com chaves que começam com `bling:`

## Estrutura de Armazenamento de Erros

### 1. Chaves de Metadata

As chaves de metadata seguem o padrão `bling:{tipo}` ou `bling:{blingId}`:

```typescript
// Chaves padrão
const METADATA_KEYS = {
  ORDER: 'bling:order',      // Integração de pedidos/contas
  INVOICE: 'bling:invoice',   // Integração de notas fiscais
  CUSTOM: 'bling:{blingId}'   // Chave customizada por cliente Bling
}
```

### 2. Estrutura dos Metadados

```typescript
interface BlingMetadata {
  // Sucesso
  id?: number;           // ID do pedido no Bling
  invoiceId?: string;    // ID da nota fiscal no Bling
  account?: boolean;     // Se as contas foram lançadas
  blingId?: number;      // ID do produto no Bling (em OrderLine)
  
  // Erro
  error?: string;        // Mensagem de erro
  
  // Cancelamento
  blingCancelledAt?: string;
  blingCancellationReason?: string;
}

// Exemplo no pedido
order.metadata = {
  "bling:order": {
    id: 123456,
    account: true
  },
  "bling:invoice": {
    invoiceId: "NF-789",
    error: "401: Token expirado"
  }
}
```

## Códigos de Eventos de Erro

### Eventos de Configuração
- `BLING_ORDER_CONFIG_ERROR`: Configuração inválida (pagamento/vendedor)
- `BLING_INVOICE_CONFIG_ERROR`: Configuração de NF inválida

### Eventos de Autenticação
- `BLING_ORDER_AUTH_ERROR`: Falha na autenticação para pedidos
- `BLING_INVOICE_AUTH_ERROR`: Falha na autenticação para NFs

### Eventos de Criação
- `BLING_ORDER_CREATE_ERROR`: Erro ao criar pedido
- `BLING_ORDER_CREATE_SUCCESS`: Pedido criado com sucesso
- `BLING_INVOICE_CREATE_ERROR`: Erro ao criar nota fiscal
- `BLING_INVOICE_CREATE_SUCCESS`: NF criada com sucesso

### Eventos de Lançamento
- `BLING_ORDER_ACCOUNTS_ERROR`: Erro ao lançar contas
- `BLING_ORDER_ACCOUNTS_SUCCESS`: Contas lançadas com sucesso
- `BLING_INVOICE_LAUNCH_ERROR`: Erro ao emitir NF
- `BLING_INVOICE_LAUNCH_SUCCESS`: NF emitida com sucesso

## Estrutura de OrderEvent

```typescript
interface OrderEvent {
  id: string;
  orderId: string;
  code: string;                    // Código do evento (ex: BLING_ORDER_CREATE_ERROR)
  name: string;                     // Nome legível do evento
  description: string;              // Descrição detalhada
  processed: boolean;               // Se foi processado
  metadata?: {
    // Para erros
    error?: string;                 // Mensagem de erro
    status?: number;                // Status HTTP (401, 500, etc)
    data?: any;                     // Resposta completa do Bling
    url?: string;                   // Endpoint que falhou
    payload?: any;                  // Dados enviados
    timestamp: string;              // Quando ocorreu
    
    // Para sucessos
    orderId?: number;               // ID do pedido no Bling
    invoiceId?: string;             // ID da NF no Bling
    blingOrderId?: number;          // ID interno do Bling
    
    // Configuração
    paymentId?: number;
    sellerId?: number;
  };
  createdAt: Date;
}
```

## Guia de Implementação para o Frontend

### 1. Buscar Pedidos com Erros do Bling

```typescript
// Query GraphQL
const GET_BLING_ERRORS = gql`
  query GetBlingErrors($companyId: ID!) {
    orders(
      where: {
        companyId: $companyId
        OR: [
          { metadata_contains: "bling:" },
          { events_some: { code_starts_with: "BLING_" } }
        ]
      }
    ) {
      id
      displayId
      status
      metadata
      events {
        id
        code
        name
        description
        metadata
        createdAt
      }
    }
  }
`;
```

### 2. Filtrar Eventos do Bling

```typescript
function getBlingEvents(order: Order): OrderEvent[] {
  return order.events.filter(event => 
    event.code.startsWith('BLING_')
  );
}

function getBlingErrors(order: Order): OrderEvent[] {
  return order.events.filter(event => 
    event.code.startsWith('BLING_') && 
    event.code.includes('ERROR')
  );
}

function getBlingMetadata(order: Order): Record<string, any> {
  const blingData: Record<string, any> = {};
  
  Object.entries(order.metadata || {}).forEach(([key, value]) => {
    if (key.startsWith('bling:')) {
      blingData[key] = value;
    }
  });
  
  return blingData;
}
```

### 3. Componente de Visualização de Erros

```tsx
interface BlingErrorViewerProps {
  order: Order;
}

export function BlingErrorViewer({ order }: BlingErrorViewerProps) {
  const blingEvents = getBlingEvents(order);
  const blingMetadata = getBlingMetadata(order);
  const errors = getBlingErrors(order);
  
  return (
    <div className="bling-integration-status">
      {/* Status Geral */}
      <div className="status-summary">
        <h3>Status da Integração Bling</h3>
        
        {/* Verificar cada tipo de integração */}
        {Object.entries(blingMetadata).map(([key, data]) => (
          <div key={key} className="integration-item">
            <span className="integration-type">
              {key.replace('bling:', '').toUpperCase()}
            </span>
            
            {data.error ? (
              <span className="status error">
                ❌ Erro: {data.error}
              </span>
            ) : data.id || data.invoiceId ? (
              <span className="status success">
                ✅ Integrado (ID: {data.id || data.invoiceId})
              </span>
            ) : (
              <span className="status pending">
                ⏳ Pendente
              </span>
            )}
          </div>
        ))}
      </div>
      
      {/* Lista de Erros */}
      {errors.length > 0 && (
        <div className="error-list">
          <h4>Erros Encontrados</h4>
          {errors.map((event) => (
            <ErrorCard key={event.id} event={event} />
          ))}
        </div>
      )}
      
      {/* Timeline de Eventos */}
      <div className="event-timeline">
        <h4>Histórico de Integração</h4>
        {blingEvents
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .map((event) => (
            <EventTimelineItem key={event.id} event={event} />
          ))}
      </div>
    </div>
  );
}
```

### 4. Componente de Cartão de Erro

```tsx
function ErrorCard({ event }: { event: OrderEvent }) {
  const [expanded, setExpanded] = useState(false);
  
  return (
    <div className="error-card">
      <div className="error-header" onClick={() => setExpanded(!expanded)}>
        <span className="error-code">{event.code}</span>
        <span className="error-name">{event.name}</span>
        <span className="error-time">
          {formatDate(event.createdAt)}
        </span>
      </div>
      
      <div className="error-description">
        {event.description}
      </div>
      
      {expanded && event.metadata && (
        <div className="error-details">
          {event.metadata.status && (
            <div>
              <strong>Status HTTP:</strong> {event.metadata.status}
            </div>
          )}
          
          {event.metadata.url && (
            <div>
              <strong>Endpoint:</strong> {event.metadata.url}
            </div>
          )}
          
          {event.metadata.error && (
            <div>
              <strong>Mensagem:</strong> {event.metadata.error}
            </div>
          )}
          
          {event.metadata.data && (
            <details>
              <summary>Resposta Completa</summary>
              <pre>{JSON.stringify(event.metadata.data, null, 2)}</pre>
            </details>
          )}
          
          {event.metadata.payload && (
            <details>
              <summary>Dados Enviados</summary>
              <pre>{JSON.stringify(event.metadata.payload, null, 2)}</pre>
            </details>
          )}
        </div>
      )}
    </div>
  );
}
```

### 5. Filtros Avançados

```tsx
interface BlingFilterOptions {
  showOnlyErrors: boolean;
  integrationType: 'all' | 'order' | 'invoice';
  dateRange?: { start: Date; end: Date };
  errorCode?: string;
}

function useBlingIntegrationFilter(
  orders: Order[],
  options: BlingFilterOptions
) {
  return useMemo(() => {
    return orders.filter(order => {
      const blingMetadata = getBlingMetadata(order);
      const blingEvents = getBlingEvents(order);
      
      // Sem dados do Bling
      if (Object.keys(blingMetadata).length === 0 && blingEvents.length === 0) {
        return false;
      }
      
      // Filtrar apenas erros
      if (options.showOnlyErrors) {
        const hasError = Object.values(blingMetadata).some(data => data.error);
        const hasErrorEvent = blingEvents.some(e => e.code.includes('ERROR'));
        if (!hasError && !hasErrorEvent) return false;
      }
      
      // Filtrar por tipo
      if (options.integrationType !== 'all') {
        const key = `bling:${options.integrationType}`;
        if (!blingMetadata[key]) return false;
      }
      
      // Filtrar por data
      if (options.dateRange) {
        const relevantEvents = blingEvents.filter(e => {
          const date = new Date(e.createdAt);
          return date >= options.dateRange.start && date <= options.dateRange.end;
        });
        if (relevantEvents.length === 0) return false;
      }
      
      // Filtrar por código de erro
      if (options.errorCode) {
        const hasCode = blingEvents.some(e => e.code === options.errorCode);
        if (!hasCode) return false;
      }
      
      return true;
    });
  }, [orders, options]);
}
```

### 6. Dashboard de Monitoramento

```tsx
export function BlingIntegrationDashboard({ companyId }: { companyId: string }) {
  const { data, loading } = useQuery(GET_BLING_ERRORS, {
    variables: { companyId },
    pollInterval: 30000, // Atualizar a cada 30 segundos
  });
  
  const stats = useMemo(() => {
    if (!data?.orders) return null;
    
    const total = data.orders.length;
    const withErrors = data.orders.filter(o => 
      getBlingErrors(o).length > 0
    ).length;
    const integrated = data.orders.filter(o => {
      const meta = getBlingMetadata(o);
      return Object.values(meta).some(m => m.id || m.invoiceId);
    }).length;
    
    return {
      total,
      withErrors,
      integrated,
      pending: total - integrated - withErrors,
      errorRate: total > 0 ? (withErrors / total * 100).toFixed(1) : 0,
    };
  }, [data]);
  
  if (loading) return <Spinner />;
  
  return (
    <div className="bling-dashboard">
      <div className="stats-grid">
        <StatCard 
          label="Total de Pedidos" 
          value={stats.total} 
          icon="📦"
        />
        <StatCard 
          label="Integrados" 
          value={stats.integrated} 
          color="success"
          icon="✅"
        />
        <StatCard 
          label="Com Erros" 
          value={stats.withErrors} 
          color="error"
          icon="❌"
        />
        <StatCard 
          label="Pendentes" 
          value={stats.pending} 
          color="warning"
          icon="⏳"
        />
        <StatCard 
          label="Taxa de Erro" 
          value={`${stats.errorRate}%`} 
          color={stats.errorRate > 10 ? 'error' : 'success'}
          icon="📊"
        />
      </div>
      
      <div className="recent-errors">
        <h3>Erros Recentes</h3>
        {data.orders
          .filter(o => getBlingErrors(o).length > 0)
          .slice(0, 10)
          .map(order => (
            <BlingErrorViewer key={order.id} order={order} />
          ))}
      </div>
    </div>
  );
}
```

## Tipos de Erro Comuns e Soluções

### 1. Erros de Autenticação (401)
```typescript
{
  code: "BLING_ORDER_AUTH_ERROR",
  metadata: {
    status: 401,
    error: "Token expirado ou inválido"
  }
}
// Solução: Renovar token OAuth do Bling
```

### 2. Erros de Configuração
```typescript
{
  code: "BLING_ORDER_CONFIG_ERROR",
  metadata: {
    paymentId: -1,
    sellerId: -1,
    error: "Configuração de pagamento ou vendedor inválida"
  }
}
// Solução: Configurar corretamente no painel admin
```

### 3. Erros de Validação (400)
```typescript
{
  code: "BLING_ORDER_CREATE_ERROR",
  metadata: {
    status: 400,
    data: {
      message: "CPF/CNPJ inválido",
      field: "contato.cpfCnpj"
    }
  }
}
// Solução: Corrigir dados do cliente
```

### 4. Erros de Produto Não Encontrado
```typescript
{
  code: "BLING_ORDER_CREATE_ERROR",
  metadata: {
    status: 404,
    error: "Produto com SKU 'ABC123' não encontrado no Bling"
  }
}
// Solução: Sincronizar produtos com o Bling
```

## Queries Úteis

### Buscar pedidos com erro específico
```typescript
const orders = data.orders.filter(order => 
  order.events.some(e => 
    e.code === 'BLING_ORDER_AUTH_ERROR'
  )
);
```

### Buscar pedidos pendentes de integração
```typescript
const pending = data.orders.filter(order => {
  const meta = getBlingMetadata(order);
  return Object.keys(meta).length === 0 || 
         Object.values(meta).every(m => !m.id && !m.invoiceId);
});
```

### Buscar pedidos com integração parcial
```typescript
const partial = data.orders.filter(order => {
  const meta = getBlingMetadata(order);
  const hasOrder = meta['bling:order']?.id;
  const hasInvoice = meta['bling:invoice']?.invoiceId;
  return (hasOrder && !hasInvoice) || (!hasOrder && hasInvoice);
});
```

## Webhook para Notificações

```typescript
// Configurar webhook para receber notificações de erros
interface BlingErrorWebhook {
  orderId: string;
  displayId: string;
  errorCode: string;
  errorMessage: string;
  metadata: any;
  timestamp: string;
}

// Endpoint para receber notificações
app.post('/webhooks/bling-errors', (req, res) => {
  const error: BlingErrorWebhook = req.body;
  
  // Notificar admin
  notifyAdmin({
    title: `Erro Bling: ${error.errorCode}`,
    message: `Pedido ${error.displayId}: ${error.errorMessage}`,
    severity: 'high',
  });
  
  // Registrar no sistema de monitoramento
  logger.error('Bling integration error', error);
  
  res.status(200).send('OK');
});
```

## Considerações de Performance

1. **Indexação**: Criar índices no banco para queries com `metadata` contendo "bling:"
2. **Cache**: Cachear resultados de queries frequentes
3. **Paginação**: Implementar paginação para listas grandes
4. **Polling**: Usar polling ou websockets para atualizações em tempo real
5. **Agregação**: Pré-calcular estatísticas em background

## Exemplo de Uso Completo

```tsx
function OrderManagementPage() {
  const [filter, setFilter] = useState<BlingFilterOptions>({
    showOnlyErrors: false,
    integrationType: 'all',
  });
  
  const { data, loading, refetch } = useQuery(GET_ORDERS_WITH_BLING);
  const filteredOrders = useBlingIntegrationFilter(data?.orders || [], filter);
  
  return (
    <div>
      <BlingIntegrationDashboard companyId={companyId} />
      
      <FilterBar 
        filter={filter} 
        onChange={setFilter}
      />
      
      <OrderList>
        {filteredOrders.map(order => (
          <OrderCard key={order.id}>
            <OrderInfo order={order} />
            <BlingErrorViewer order={order} />
            
            <Actions>
              <Button onClick={() => retryBlingIntegration(order.id)}>
                Tentar Novamente
              </Button>
              <Button onClick={() => viewBlingDetails(order)}>
                Ver Detalhes
              </Button>
            </Actions>
          </OrderCard>
        ))}
      </OrderList>
    </div>
  );
}
```