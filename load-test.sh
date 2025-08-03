#!/bin/bash

# Load testing script for observability demo
# Generates 260-320 random requests to test distributed tracing and metrics

# Generate random number of requests between 260-320
MIN_REQUESTS=260
MAX_REQUESTS=320
TOTAL_REQUESTS=$((RANDOM % (MAX_REQUESTS - MIN_REQUESTS + 1) + MIN_REQUESTS))

echo "🚀 Starting load test with $TOTAL_REQUESTS requests..."
echo "📊 This will generate traces and metrics for testing"

# User IDs to randomly select from (1-3 exist, 4+ will generate 404s)
USER_IDS=(1 2 3 4 5 6)

# Track request counts
SUCCESS_COUNT=0
ERROR_COUNT=0

for ((i=1; i<=TOTAL_REQUESTS; i++)); do
    # Randomly select user ID
    USER_ID=${USER_IDS[$RANDOM % ${#USER_IDS[@]}]}
    
    # Make request and capture response code
    RESPONSE_CODE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/api/users/$USER_ID)
    
    if [[ $RESPONSE_CODE == "200" ]]; then
        SUCCESS_COUNT=$((SUCCESS_COUNT + 1))
        echo -n "✅"
    else
        ERROR_COUNT=$((ERROR_COUNT + 1))
        echo -n "❌"
    fi
    
    # Add some variety in timing
    if [[ $((i % 50)) -eq 0 ]]; then
        echo " [$i/$TOTAL_REQUESTS]"
        # Brief pause every 50 requests to see metrics update
        sleep 1
    fi
    
    # Random delay between requests (50-200ms)
    sleep $(echo "scale=3; $RANDOM/32767 * 0.15 + 0.05" | bc -l) 2>/dev/null || sleep 0.1
done

echo ""
echo "🎉 Load test completed!"
echo "📈 Total requests: $TOTAL_REQUESTS"
echo "✅ Successful: $SUCCESS_COUNT"
echo "❌ Errors: $ERROR_COUNT"
echo ""
echo "🔍 Check observability dashboards:"
echo "   • Jaeger traces: http://localhost:16686"
echo "   • Prometheus: http://localhost:9090"  
echo "   • Grafana: http://localhost:3333"
echo ""
echo "📊 Try these Prometheus queries:"
echo "   • Total requests: sum(http_requests_total)"
echo "   • Error rate: sum(rate(http_requests_total{status!~'2..'}[5m])) / sum(rate(http_requests_total[5m]))"
echo "   • P95 latency: histogram_quantile(0.95, sum(rate(http_request_duration_seconds_bucket[5m])) by (le))"